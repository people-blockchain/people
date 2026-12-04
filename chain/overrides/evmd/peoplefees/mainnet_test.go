package peoplefees

import (
	"errors"
	"testing"

	sdk "github.com/cosmos/cosmos-sdk/types"
)

// Testnet and local chains must keep routing to the testnet multisig, so the running testnet
// replays its history unchanged with a binary that also knows mainnet.
func TestTreasuryMultisigAddressForTestnet(t *testing.T) {
	for _, id := range []string{"people_97401-1", "people_9000-1", ""} {
		got, err := TreasuryMultisigAddressFor(id)
		if err != nil {
			t.Fatalf("%q: unexpected error %v", id, err)
		}
		if got != TreasuryMultisigAddress {
			t.Fatalf("%q: want testnet multisig %s, got %s", id, TreasuryMultisigAddress, got)
		}
		if err := CheckMainnetConfig(id); err != nil {
			t.Fatalf("%q: CheckMainnetConfig must pass off mainnet, got %v", id, err)
		}
	}
}

// Mainnet must never fall back to the testnet multisig (its keys sit on the testnet VPS).
func TestTreasuryMultisigAddressForMainnet(t *testing.T) {
	if MainnetTreasuryMultisigAddress == "" {
		t.Fatal("this binary must carry the mainnet treasury multisig")
	}
	got, err := TreasuryMultisigAddressFor(MainnetChainID)
	if err != nil {
		t.Fatalf("unexpected error %v", err)
	}
	if got == TreasuryMultisigAddress {
		t.Fatal("mainnet multisig must differ from the testnet multisig")
	}
	if got != MainnetTreasuryMultisigAddress {
		t.Fatalf("want %s, got %s", MainnetTreasuryMultisigAddress, got)
	}
	if err := CheckMainnetConfig(MainnetChainID); err != nil {
		t.Fatalf("CheckMainnetConfig must pass on mainnet with the multisig set, got %v", err)
	}
}

// A binary built without the mainnet multisig must fail closed on mainnet only.
func TestTreasuryMultisigAddressForMainnetFailsClosedWhenUnset(t *testing.T) {
	got, err := treasuryMultisigAddressFor(MainnetChainID, "")
	if !errors.Is(err, ErrMainnetTreasuryUnset) {
		t.Fatalf("unset mainnet multisig must fail closed, got addr=%q err=%v", got, err)
	}
	got, err = treasuryMultisigAddressFor("people_97401-1", "")
	if err != nil || got != TreasuryMultisigAddress {
		t.Fatalf("testnet must ignore the mainnet setting, got addr=%q err=%v", got, err)
	}
}

// At height 1 nothing is routed, on mainnet as on testnet, and the configured mainnet binary
// does not halt.
func TestRouteModelAFeesHeightOneIsNoop(t *testing.T) {
	for _, id := range []string{MainnetChainID, "people_97401-1"} {
		if err := RouteModelAFees(sdk.Context{}.WithChainID(id).WithBlockHeight(1), nil, nil, nil); err != nil {
			t.Fatalf("%s height 1: %v", id, err)
		}
	}
}
