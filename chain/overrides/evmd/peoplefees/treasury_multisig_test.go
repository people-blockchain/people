package peoplefees

import (
	"encoding/hex"
	"testing"

	"github.com/cosmos/evm/crypto/ethsecp256k1"
	"github.com/ethereum/go-ethereum/common"

	kmultisig "github.com/cosmos/cosmos-sdk/crypto/keys/multisig"
	"github.com/cosmos/cosmos-sdk/crypto/keys/secp256k1"
	cryptotypes "github.com/cosmos/cosmos-sdk/crypto/types"
	"github.com/cosmos/cosmos-sdk/types/bech32"
)

// Bech32Prefix mirrors cmd/evmd/config.Bech32Prefix without importing that package (avoids
// pulling in the full app wiring, and the global sdk.Config can only be sealed once per process).
const bech32Prefix = "people"

// treasuryMultisigPubkeysHex must stay byte-for-byte equal to
// chain/emission/allocation.json `treasury_multisig.public_keys_secp256k1_hex` — cross-checked
// textually against allocation.json by validate-emission-genesis.py (CHAIN-M5 part 2).
var treasuryMultisigPubkeysHex = []string{
	"0211f37d541a43e7c6afbfd00e163130563719d817522db5218cc95318e608304b",
	"034388487f8f6e1f66eca64cb0ec1f9ef5755d2816d9ed8d22cd5da756e00e6e6f",
	"02895b4bc696fc47b4133e1cf389cc625dc963ecd0258366799223f2307f38cbe9",
}

const treasuryMultisigThreshold = 2

func mustAddress(t *testing.T, pk cryptotypes.PubKey) string {
	t.Helper()
	addr, err := bech32.ConvertAndEncode(bech32Prefix, pk.Address().Bytes())
	if err != nil {
		t.Fatalf("bech32 encode: %v", err)
	}
	return addr
}

// TestTreasuryMultisigAddressDerivesFromDeclaredEthsecp256k1Pubkeys proves
// TreasuryMultisigAddress (feesplit.go) really is the 2-of-3 LegacyAminoPubKey multisig built
// from the three declared ethsecp256k1 pubkeys — not a typo'd or hand-edited address that nobody
// can actually produce a valid multisig signature for (CHAIN-M5 part 1).
func TestTreasuryMultisigAddressDerivesFromDeclaredEthsecp256k1Pubkeys(t *testing.T) {
	pubkeys := make([]cryptotypes.PubKey, len(treasuryMultisigPubkeysHex))
	for i, h := range treasuryMultisigPubkeysHex {
		key, err := hex.DecodeString(h)
		if err != nil {
			t.Fatalf("decode pubkey %d: %v", i, err)
		}
		pubkeys[i] = &ethsecp256k1.PubKey{Key: key}
	}

	multisigPk := kmultisig.NewLegacyAminoPubKey(treasuryMultisigThreshold, pubkeys)
	got := mustAddress(t, multisigPk)

	if got != TreasuryMultisigAddress {
		t.Fatalf("derived multisig address %s does not match TreasuryMultisigAddress %s", got, TreasuryMultisigAddress)
	}
}

// TestTreasuryMultisigAddressRejectsWrongKeyType proves the key *type* matters: the same hex
// bytes interpreted as plain cosmos secp256k1 (instead of ethsecp256k1) pubkeys produce a
// different address, so a mainnet regeneration that accidentally used the wrong pubkey type
// would be caught by this test (see allocation.json treasury_multisig note / CHAIN-M5).
func TestTreasuryMultisigAddressRejectsWrongKeyType(t *testing.T) {
	pubkeys := make([]cryptotypes.PubKey, len(treasuryMultisigPubkeysHex))
	for i, h := range treasuryMultisigPubkeysHex {
		key, err := hex.DecodeString(h)
		if err != nil {
			t.Fatalf("decode pubkey %d: %v", i, err)
		}
		pubkeys[i] = &secp256k1.PubKey{Key: key}
	}

	multisigPk := kmultisig.NewLegacyAminoPubKey(treasuryMultisigThreshold, pubkeys)
	got := mustAddress(t, multisigPk)

	if got == TreasuryMultisigAddress {
		t.Fatalf("plain secp256k1 pubkeys must NOT derive TreasuryMultisigAddress, but they did: %s", got)
	}
}

// mainnetSigners are the three mainnet signers, the owners of the Base sale Safe
// 0x60E8F06E8E7db0C6f8c5B388c00485DF08790AB6. Must match allocation-mainnet.json `signers`.
var mainnetSigners = []struct {
	name, pubkeyHex, bech32, evm string
}{
	{"alex", "03e0aa819a400c417d99cb9f742a19cc6f5daaeaa8cf921af4dba3ff56862ce695", "people12y9ju28fxmfkau0dmf7fafvjudv6kh2gj8akjs", "0x510B2e28e936d36eF1EDDA7C9ea592e359aB5D48"},
	{"kirill", "02360831c9c8c8bc4b61a7b04f0b22535701902e1351a9232a3c60bd380e1cbc50", "people1dp000n5e5lyth3aauzcjt9phv93am49jfk8764", "0x685Ef7cE99a7C8bBC7BdE0B12594376163DDd4B2"},
	{"safepal", "0242af099c8cb1e86bbd999f003977bd38cebc5375547bde7f30d4b9cfbbb08651", "people1ellj2a7srvjffcrfntz7p5005ey9l7xsmvh9fc", "0xCFFF2577D01b2494E0699Ac5E0D1EFA6485fF8D0"},
}

// The mainnet multisig key lists below must stay byte-for-byte equal (same ORDER, which is
// part of the address) to allocation-mainnet.json `treasury_multisig.public_keys_secp256k1_hex`
// and `buckets.{team,community}.controller_multisig.public_keys_secp256k1_hex`;
// validate-emission-genesis.py (PEOPLE_ALLOCATION=emission/allocation-mainnet.json) cross-checks them.

// Treasury (treasury, sale, liquidity, fee shares): alex, kirill, safepal.
var mainnetTreasuryMultisigPubkeysHex = []string{
	"03e0aa819a400c417d99cb9f742a19cc6f5daaeaa8cf921af4dba3ff56862ce695",
	"02360831c9c8c8bc4b61a7b04f0b22535701902e1351a9232a3c60bd380e1cbc50",
	"0242af099c8cb1e86bbd999f003977bd38cebc5375547bde7f30d4b9cfbbb08651",
}

// Team: safepal, kirill, alex.
var mainnetTeamMultisigPubkeysHex = []string{
	"0242af099c8cb1e86bbd999f003977bd38cebc5375547bde7f30d4b9cfbbb08651",
	"02360831c9c8c8bc4b61a7b04f0b22535701902e1351a9232a3c60bd380e1cbc50",
	"03e0aa819a400c417d99cb9f742a19cc6f5daaeaa8cf921af4dba3ff56862ce695",
}

const mainnetTeamMultisigAddress = "people1tshwvqz8d7ntr4jszle6ez4h0z99a6ejf63svg"

// Community: kirill, alex, safepal.
var mainnetCommunityMultisigPubkeysHex = []string{
	"02360831c9c8c8bc4b61a7b04f0b22535701902e1351a9232a3c60bd380e1cbc50",
	"03e0aa819a400c417d99cb9f742a19cc6f5daaeaa8cf921af4dba3ff56862ce695",
	"0242af099c8cb1e86bbd999f003977bd38cebc5375547bde7f30d4b9cfbbb08651",
}

const mainnetCommunityMultisigAddress = "people185pjlmex5n4aksxvsxl33njcydytly7vjvm6pe"

func mainnetMultisigAddress(t *testing.T, keysHex []string) string {
	t.Helper()
	if len(keysHex) != 3 {
		t.Fatalf("mainnet multisig needs 3 pubkeys, got %d", len(keysHex))
	}
	pubkeys := make([]cryptotypes.PubKey, len(keysHex))
	for i, h := range keysHex {
		key, err := hex.DecodeString(h)
		if err != nil {
			t.Fatalf("decode mainnet pubkey %d: %v", i, err)
		}
		pubkeys[i] = &ethsecp256k1.PubKey{Key: key}
	}
	return mustAddress(t, kmultisig.NewLegacyAminoPubKey(treasuryMultisigThreshold, pubkeys))
}

// TestMainnetSignerPubkeysDeriveListedAddresses proves each mainnet signer public key belongs
// to the published address (bech32 and EIP-55 EVM form) of that signer.
func TestMainnetSignerPubkeysDeriveListedAddresses(t *testing.T) {
	for _, s := range mainnetSigners {
		key, err := hex.DecodeString(s.pubkeyHex)
		if err != nil {
			t.Fatalf("%s: decode pubkey: %v", s.name, err)
		}
		pk := &ethsecp256k1.PubKey{Key: key}
		if got := mustAddress(t, pk); got != s.bech32 {
			t.Fatalf("%s: pubkey derives %s, listed %s", s.name, got, s.bech32)
		}
		if got := common.BytesToAddress(pk.Address().Bytes()).Hex(); got != s.evm {
			t.Fatalf("%s: pubkey derives %s, listed %s", s.name, got, s.evm)
		}
	}
}

// TestMainnetMultisigsDeriveFromSignerPubkeys proves the treasury, team and community
// addresses are the 2-of-3 LegacyAminoPubKey multisigs of exactly the three mainnet signers in
// the declared order, that the three are distinct accounts, and that no mainnet key is a
// testnet signer key. The treasury one is the address compiled into the binary.
func TestMainnetMultisigsDeriveFromSignerPubkeys(t *testing.T) {
	signerKeys := map[string]bool{}
	for _, s := range mainnetSigners {
		signerKeys[s.pubkeyHex] = true
	}
	testnet := map[string]bool{}
	for _, h := range treasuryMultisigPubkeysHex {
		testnet[h] = true
	}
	cases := []struct {
		name string
		keys []string
		want string
	}{
		{"treasury", mainnetTreasuryMultisigPubkeysHex, MainnetTreasuryMultisigAddress},
		{"team", mainnetTeamMultisigPubkeysHex, mainnetTeamMultisigAddress},
		{"community", mainnetCommunityMultisigPubkeysHex, mainnetCommunityMultisigAddress},
	}
	seen := map[string]string{}
	for _, c := range cases {
		used := map[string]bool{}
		for i, h := range c.keys {
			if testnet[h] {
				t.Fatalf("%s: pubkey %d reuses a testnet signer key", c.name, i)
			}
			if !signerKeys[h] || used[h] {
				t.Fatalf("%s: pubkey %d is not a distinct mainnet signer key", c.name, i)
			}
			used[h] = true
		}
		got := mainnetMultisigAddress(t, c.keys)
		if got != c.want {
			t.Fatalf("%s: derived multisig %s does not match %s", c.name, got, c.want)
		}
		if other, dup := seen[got]; dup {
			t.Fatalf("%s and %s derive the same multisig %s", c.name, other, got)
		}
		seen[got] = c.name
	}
	if MainnetTreasuryMultisigAddress == TreasuryMultisigAddress {
		t.Fatal("mainnet treasury multisig must differ from the testnet multisig")
	}
}

// TestMainnetMultisigKeyOrderMatters pins that a different signer order is a different
// account: signers must recreate team and community with `keys add --multisig ... --nosort`.
func TestMainnetMultisigKeyOrderMatters(t *testing.T) {
	reversed := []string{mainnetTreasuryMultisigPubkeysHex[2], mainnetTreasuryMultisigPubkeysHex[1], mainnetTreasuryMultisigPubkeysHex[0]}
	if got := mainnetMultisigAddress(t, reversed); got == MainnetTreasuryMultisigAddress {
		t.Fatalf("reversed key order must not derive the treasury multisig, got %s", got)
	}
}
