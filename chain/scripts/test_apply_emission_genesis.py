#!/usr/bin/env python3
"""CHAIN-M2: apply-emission-genesis.py must refuse to re-patch an already-patched genesis
instead of duplicating validator_reserve_appl balances / desyncing bank.supply."""
from __future__ import annotations

import base64
import importlib.util
import json
import unittest
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODULE_PATH = ROOT / "scripts" / "apply-emission-genesis.py"

spec = importlib.util.spec_from_file_location("apply_emission_genesis", MODULE_PATH)
apply_emission_genesis = importlib.util.module_from_spec(spec)
assert spec.loader is not None
spec.loader.exec_module(apply_emission_genesis)


def minimal_genesis() -> dict:
    return {
        "genesis_time": "2026-01-01T00:00:00Z",
        "app_state": {
            "auth": {
                "accounts": [
                    {
                        "@type": "/cosmos.auth.v1beta1.BaseAccount",
                        "address": "people1gentxsigner0000000000000000000000000",
                        "pub_key": None,
                        "account_number": "0",
                        "sequence": "0",
                    }
                ]
            },
            "bank": {"balances": [], "supply": []},
            "mint": {},
            "distribution": {},
            "staking": {"params": {}},
            "evm": {"params": {}},
            "gov": {},
            "erc20": {},
        },
    }


class ApplyEmissionGenesisIdempotencyTests(unittest.TestCase):
    def setUp(self) -> None:
        self.cfg = apply_emission_genesis.load_allocation()

    def test_second_run_refuses_to_repatch_and_leaves_state_untouched(self, tmp_path=None) -> None:
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "genesis.json"
            path.write_text(json.dumps(minimal_genesis()))

            apply_emission_genesis.apply_emission(path, self.cfg)
            once = json.loads(path.read_text())
            supply_once = once["app_state"]["bank"]["supply"]
            balances_once = once["app_state"]["bank"]["balances"]

            with self.assertRaises(SystemExit) as cm:
                apply_emission_genesis.apply_emission(path, self.cfg)
            self.assertNotEqual(cm.exception.code, 0)

            twice = json.loads(path.read_text())
            self.assertEqual(twice["app_state"]["bank"]["supply"], supply_once)
            self.assertEqual(twice["app_state"]["bank"]["balances"], balances_once)

    def test_is_already_patched_detects_peoplefees_marker(self) -> None:
        data = minimal_genesis()
        self.assertFalse(apply_emission_genesis.is_already_patched(data, self.cfg))
        data["app_state"]["peoplefees"] = {"params": {}}
        self.assertTrue(apply_emission_genesis.is_already_patched(data, self.cfg))

    def test_is_already_patched_detects_multisig_balance_marker(self) -> None:
        data = minimal_genesis()
        multisig_addr = self.cfg["treasury_multisig"]["address"]
        data["app_state"]["bank"]["balances"].append(
            {"address": multisig_addr, "coins": [{"denom": "appl", "amount": "1"}]}
        )
        self.assertTrue(apply_emission_genesis.is_already_patched(data, self.cfg))


VALIDATE_PATH = ROOT / "scripts" / "validate-emission-genesis.py"
vspec = importlib.util.spec_from_file_location("validate_emission_genesis", VALIDATE_PATH)
validate_emission_genesis = importlib.util.module_from_spec(vspec)
assert vspec.loader is not None
vspec.loader.exec_module(validate_emission_genesis)

MONTH = apply_emission_genesis.SECONDS_PER_MONTH


def sdk_vested(original: int, start: int, end: int, t: int) -> int:
    """Mirrors cosmos-sdk x/auth/vesting ContinuousVestingAccount.GetVestedCoins: nothing up to
    start_time, everything from end_time, linear (rounded) in between."""
    if t <= start:
        return 0
    if t >= end:
        return original
    return round(Fraction(original * (t - start), end - start))


def spendable(balance: int, original: int, start: int, end: int, t: int, spent: int) -> int:
    """Spendable = balance - still-locked, where the account already sent `spent` out."""
    locked = original - sdk_vested(original, start, end, t)
    return max(0, balance - spent - locked)


class CliffLinearVestingTests(unittest.TestCase):
    """A11 (owner decision): team and treasury = 0% at genesis, 6-month cliff, then 18 months
    linear; liquidity on the treasury multisig address stays spendable from genesis."""

    @classmethod
    def setUpClass(cls) -> None:
        import tempfile

        cls.cfg = apply_emission_genesis.load_allocation()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "genesis.json"
            path.write_text(json.dumps(minimal_genesis()))
            apply_emission_genesis.apply_emission(path, cls.cfg)
            cls.genesis = json.loads(path.read_text())
            cls.validate_errors = validate_emission_genesis.validate_file(path)
        cls.genesis_time = apply_emission_genesis.parse_genesis_time(cls.genesis)

    def account(self, address: str) -> dict:
        acc = validate_emission_genesis.find_account(self.genesis, address)
        self.assertIsNotNone(acc, address)
        return acc

    def schedule(self, address: str) -> tuple[int, int, int, int]:
        acc = self.account(address)
        self.assertTrue(acc["@type"].endswith("ContinuousVestingAccount"), acc["@type"])
        bva = acc["base_vesting_account"]
        original = int(bva["original_vesting"][0]["amount"])
        balance = validate_emission_genesis.account_balance(self.genesis, address)
        return original, int(acc["start_time"]), int(bva["end_time"]), balance

    def vesting_cases(self):
        team = self.cfg["buckets"]["team"]
        treasury = self.cfg["buckets"]["treasury"]
        return [
            ("team", team["account"], int(team["amount_appl"]), 0),
            ("treasury", self.cfg["treasury_multisig"]["address"], int(treasury["amount_appl"]),
             int(self.cfg["buckets"]["liquidity"]["amount_appl"])),
        ]

    def test_generated_genesis_passes_validator(self) -> None:
        schedule_errors = [e for e in self.validate_errors if e.startswith(("team", "treasury"))]
        self.assertEqual(schedule_errors, [], "\n".join(schedule_errors))

    def test_allocation_is_zero_upfront_six_month_cliff_eighteen_months_linear(self) -> None:
        for name in ("team", "treasury"):
            bucket = self.cfg["buckets"][name]
            self.assertEqual(bucket["vesting_upfront_pct"], 0, name)
            self.assertEqual(bucket["vesting_cliff_months"], 6, name)
            self.assertEqual(bucket["vesting_linear_months"], 18, name)

    def test_schedule_boundaries(self) -> None:
        g0 = self.genesis_time
        for name, addr, allocation, liquid in self.vesting_cases():
            original, start, end, balance = self.schedule(addr)
            self.assertEqual(original, allocation, name)  # 100% locked at genesis
            self.assertEqual(balance, allocation + liquid, name)
            self.assertEqual(start, g0 + 6 * MONTH, name)
            self.assertEqual(end, g0 + 24 * MONTH, name)
            # genesis: nothing of the bucket spendable (liquidity bucket only, for treasury)
            self.assertEqual(spendable(balance, original, start, end, g0, 0), liquid, name)
            # 1 second before the cliff: still 0
            self.assertEqual(sdk_vested(original, start, end, start - 1), 0, name)
            # exactly at the cliff: 0 (linear part starts from 0, no lump)
            self.assertEqual(sdk_vested(original, start, end, start), 0, name)
            # right after the cliff: first second of the linear part
            self.assertEqual(sdk_vested(original, start, end, start + 1), round(Fraction(original, end - start)), name)
            # middle of the linear part (cliff + 9 months): 50%
            self.assertEqual(sdk_vested(original, start, end, start + 9 * MONTH), original // 2, name)
            # 1 second before the end: < 100%; end: 100%
            self.assertLess(sdk_vested(original, start, end, end - 1), original, name)
            self.assertEqual(sdk_vested(original, start, end, end), original, name)
            self.assertEqual(sdk_vested(original, start, end, end + 10 * 365 * 86400), original, name)

    def test_repeated_spend_at_same_time_gives_nothing_extra_and_sum_equals_allocation(self) -> None:
        for name, addr, allocation, liquid in self.vesting_cases():
            original, start, end, balance = self.schedule(addr)
            spent = 0
            t = self.genesis_time
            while t <= end + MONTH:
                out = spendable(balance, original, start, end, t, spent)
                spent += out
                self.assertEqual(spendable(balance, original, start, end, t, spent), 0, f"{name} t={t}")
                t += MONTH // 3
            self.assertEqual(spent, allocation + liquid, name)

    def test_fuzz_monotonic_and_bounded(self) -> None:
        import random

        rng = random.Random(0xA11)
        for name, addr, _allocation, _liquid in self.vesting_cases():
            original, start, end, _balance = self.schedule(addr)
            times = sorted(rng.randrange(self.genesis_time, end + 400 * 86400) for _ in range(2000))
            prev = 0
            for t in times:
                v = sdk_vested(original, start, end, t)
                self.assertGreaterEqual(v, prev, name)
                self.assertLessEqual(v, original, name)
                if t <= start:
                    self.assertEqual(v, 0, name)
                prev = v

    def test_cliff_linear_schedule_rejects_bad_buckets(self) -> None:
        bad = dict(self.cfg["buckets"]["team"], vesting_upfront_pct=101)
        with self.assertRaises(ValueError):
            apply_emission_genesis.cliff_linear_schedule(bad, 0)
        bad = dict(self.cfg["buckets"]["team"], vesting_linear_months=0)
        with self.assertRaises(ValueError):
            apply_emission_genesis.cliff_linear_schedule(bad, 0)


class MainnetAllocationTests(unittest.TestCase):
    """The committed mainnet allocation carries the real 2-of-3 multisigs and must pass; any
    placeholder, wrong key, wrong order or shared account must be refused, and testnet/mainnet
    allocations can never cross chains."""

    MAINNET = ROOT / "emission" / "allocation-mainnet.json"
    TESTNET = ROOT / "emission" / "allocation.json"
    SIGNERS = {
        "alex": ("03e0aa819a400c417d99cb9f742a19cc6f5daaeaa8cf921af4dba3ff56862ce695", "people12y9ju28fxmfkau0dmf7fafvjudv6kh2gj8akjs"),
        "kirill": ("02360831c9c8c8bc4b61a7b04f0b22535701902e1351a9232a3c60bd380e1cbc50", "people1dp000n5e5lyth3aauzcjt9phv93am49jfk8764"),
        "safepal": ("0242af099c8cb1e86bbd999f003977bd38cebc5375547bde7f30d4b9cfbbb08651", "people1ellj2a7srvjffcrfntz7p5005ey9l7xsmvh9fc"),
    }
    MULTISIGS = {
        "treasury": (("alex", "kirill", "safepal"), "people103ce98mpm02y4mn5gmrxdgxlsnmemtxtfnk4yr", "7C71929F61DBD44AEE7446C666A0DF84F79DACCB"),
        "team": (("safepal", "kirill", "alex"), "people1tshwvqz8d7ntr4jszle6ez4h0z99a6ejf63svg", "5C2EE600476FA6B1D65017F3AC8AB7788A5EEB32"),
        "community": (("kirill", "alex", "safepal"), "people185pjlmex5n4aksxvsxl33njcydytly7vjvm6pe", "3D032FEF26A4EBDB40CC81BF18CE582348BF93CC"),
    }

    def load(self, path: Path) -> dict:
        return json.loads(path.read_text())

    def completed(self) -> dict:
        return self.load(self.MAINNET)

    def test_committed_mainnet_allocation_passes(self) -> None:
        self.assertEqual(apply_emission_genesis.mainnet_blockers(self.completed()), [])

    def test_multisig_addresses_recompute_from_pubkeys(self) -> None:
        d = self.completed()
        declared = {
            "treasury": d["treasury_multisig"],
            "team": d["buckets"]["team"]["controller_multisig"],
            "community": d["buckets"]["community"]["controller_multisig"],
        }
        for name, (order, address, hex_addr) in self.MULTISIGS.items():
            keys = [self.SIGNERS[s][0] for s in order]
            derived = apply_emission_genesis.legacy_amino_multisig_address(keys, 2)
            self.assertEqual(derived, address, name)
            self.assertEqual(apply_emission_genesis.bech32_encode("people", bytes.fromhex(hex_addr)), address, name)
            self.assertEqual(declared[name]["public_keys_secp256k1_hex"], keys, name)
            self.assertEqual(declared[name]["address"], address, name)
            self.assertEqual(declared[name].get("signer_order"), list(order), name)
        self.assertEqual(len({a for _, a, _ in self.MULTISIGS.values()}), 3)
        # Testnet multisig recomputes the same way (cross-checks the encoder against a live chain).
        t = self.load(self.TESTNET)["treasury_multisig"]
        self.assertEqual(apply_emission_genesis.legacy_amino_multisig_address(t["public_keys_secp256k1_hex"], 2), t["address"])

    def test_bucket_accounts_map_to_the_right_multisig(self) -> None:
        d = self.completed()
        treasury, team, community = (self.MULTISIGS[n][1] for n in ("treasury", "team", "community"))
        self.assertEqual(d["treasury_multisig"]["address"], treasury)
        for name in ("treasury", "sale", "liquidity"):
            self.assertEqual(d["buckets"][name]["account"], treasury, name)
        self.assertEqual(d["buckets"]["team"]["account"], team)
        self.assertEqual(d["buckets"]["community"]["account"], community)
        self.assertFalse(d["treasury_multisig"]["placeholder"])
        self.assertFalse(any(b["owner_placeholder"] for b in d["buckets"].values()))
        for name, (key, addr) in self.SIGNERS.items():
            self.assertEqual(d["signers"][name]["public_key_secp256k1_hex"], key, name)
            self.assertEqual(d["signers"][name]["address"], addr, name)

    def test_placeholders_and_bad_multisigs_are_refused(self) -> None:
        blockers = apply_emission_genesis.mainnet_blockers
        d = self.completed()
        d["treasury_multisig"]["placeholder"] = True
        self.assertTrue(any("placeholder" in e for e in blockers(d)))
        d = self.completed()
        d["buckets"]["community"]["owner_placeholder"] = True
        self.assertTrue(any("bucket community" in e for e in blockers(d)))
        d = self.completed()
        keys = d["treasury_multisig"]["public_keys_secp256k1_hex"]
        keys[0], keys[1] = keys[1], keys[0]
        self.assertTrue(any("does not recompute" in e for e in blockers(d)))
        d = self.completed()
        d["buckets"]["team"]["controller_multisig"]["address"] = d["buckets"]["community"]["account"]
        self.assertTrue(any("bucket team" in e for e in blockers(d)))
        d = self.completed()
        d["buckets"]["community"]["account"] = d["buckets"]["team"]["account"]
        d["buckets"]["community"]["controller_multisig"] = d["buckets"]["team"]["controller_multisig"]
        self.assertTrue(any("community bucket must not share" in e for e in blockers(d)))
        d = self.completed()
        d["signers"]["alex"]["public_key_secp256k1_hex"] = "02" + "11" * 32
        self.assertTrue(any("not in signers" in e for e in blockers(d)))

    def test_testnet_allocation_has_no_mainnet_blockers(self) -> None:
        self.assertEqual(apply_emission_genesis.mainnet_blockers(self.load(self.TESTNET)), [])

    def test_supply_and_buckets_match_testnet(self) -> None:
        m, t = self.load(self.MAINNET), self.load(self.TESTNET)
        self.assertEqual(m["total_supply_appl"], t["total_supply_appl"])
        self.assertEqual(sum(int(b["amount_appl"]) for b in m["buckets"].values()), int(m["total_supply_appl"]))
        for name in t["buckets"]:
            self.assertEqual(m["buckets"][name]["amount_appl"], t["buckets"][name]["amount_appl"], name)
        self.assertEqual(m["fee_split_bps"], t["fee_split_bps"])
        self.assertEqual(m["validator_vesting_annual_ppl"], t["validator_vesting_annual_ppl"])

    def test_testnet_keys_faucet_and_shared_team_are_refused(self) -> None:
        d = self.completed()
        d["treasury_multisig"]["public_keys_secp256k1_hex"][0] = sorted(apply_emission_genesis.TESTNET_MULTISIG_PUBKEYS)[0]
        self.assertTrue(any("testnet signer" in e for e in apply_emission_genesis.mainnet_blockers(d)))
        d = self.completed()
        d["genesis_extra_accounts"]["accounts"] = [{"address": "people1x", "amount_appl": "1"}]
        self.assertTrue(any("genesis_extra_accounts" in e for e in apply_emission_genesis.mainnet_blockers(d)))
        d = self.completed()
        d["buckets"]["team"]["account"] = d["treasury_multisig"]["address"]
        self.assertTrue(any("team bucket" in e for e in apply_emission_genesis.mainnet_blockers(d)))
        d = self.completed()
        d["treasury_multisig"]["threshold"] = 1
        self.assertTrue(any("threshold" in e for e in apply_emission_genesis.mainnet_blockers(d)))

    def test_mainnet_genesis_builds_and_validates(self) -> None:
        """apply + validate with PEOPLE_ALLOCATION=allocation-mainnet.json on a minimal mainnet
        genesis: every rule passes except the gentx count (real gentxs come from the ceremony),
        and team/community/treasury carry their own multisig pub_keys."""
        import os
        import tempfile

        old = os.environ.get("PEOPLE_ALLOCATION")
        os.environ["PEOPLE_ALLOCATION"] = str(self.MAINNET)
        try:
            mods = {}
            for name, path in (("apply_m", MODULE_PATH), ("validate_m", VALIDATE_PATH)):
                s = importlib.util.spec_from_file_location(name, path)
                mods[name] = importlib.util.module_from_spec(s)
                s.loader.exec_module(mods[name])
        finally:
            if old is None:
                os.environ.pop("PEOPLE_ALLOCATION")
            else:
                os.environ["PEOPLE_ALLOCATION"] = old
        apply_m, validate_m = mods["apply_m"], mods["validate_m"]
        self.assertTrue(validate_m.IS_MAINNET)
        self.assertEqual(validate_m.cross_check_feesplit_go(), [])
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "genesis.json"
            g = minimal_genesis()
            g["chain_id"] = "people_97400-1"
            g["genesis_time"] = "2026-12-05T12:00:00Z"
            path.write_text(json.dumps(g))
            apply_m.apply_emission(path, apply_m.load_allocation())
            errors = validate_m.validate_file(path)
            built = json.loads(path.read_text())
        self.assertEqual([e for e in errors if "gentx" not in e], [], "\n".join(errors))
        for name, (order, address, _) in self.MULTISIGS.items():
            acc = validate_m.find_account(built, address)
            self.assertIsNotNone(acc, name)
            self.assertTrue(acc["@type"].endswith("ContinuousVestingAccount"), name)
            pk = acc["base_vesting_account"]["base_account"]["pub_key"]
            self.assertEqual(pk["threshold"], 2, name)
            want = [base64.b64encode(bytes.fromhex(self.SIGNERS[s][0])).decode() for s in order]
            self.assertEqual([k["key"] for k in pk["public_keys"]], want, name)

    def test_chain_ids_never_cross(self) -> None:
        check = apply_emission_genesis.check_chain_matches
        self.assertTrue(check({"chain_id": "people_97400-1"}, self.load(self.TESTNET)))
        self.assertTrue(check({"chain_id": "people_97401-1"}, self.load(self.MAINNET)))
        self.assertEqual(check({"chain_id": "people_97400-1"}, self.load(self.MAINNET)), [])
        self.assertEqual(check({"chain_id": "people_97401-1"}, self.load(self.TESTNET)), [])


if __name__ == "__main__":
    unittest.main()
