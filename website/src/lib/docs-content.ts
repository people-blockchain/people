import type { Language } from "./preferences";
import docsAr from "./locales/surfaces/docs-ar.json" with { type: "json" };
import docsDe from "./locales/surfaces/docs-de.json" with { type: "json" };
import docsEs from "./locales/surfaces/docs-es.json" with { type: "json" };
import docsFr from "./locales/surfaces/docs-fr.json" with { type: "json" };
import docsId from "./locales/surfaces/docs-id.json" with { type: "json" };
import docsIt from "./locales/surfaces/docs-it.json" with { type: "json" };
import docsPt from "./locales/surfaces/docs-pt.json" with { type: "json" };
import docsTr from "./locales/surfaces/docs-tr.json" with { type: "json" };
import docsVi from "./locales/surfaces/docs-vi.json" with { type: "json" };
import docsZh from "./locales/surfaces/docs-zh.json" with { type: "json" };
import docsRu from "./locales/surfaces/docs-ru.json" with { type: "json" };
import { resolveLocaleCopy } from "./locale-strict";

export type GuideSection = { id: string; title: string; lead: string; items: { title: string; text: string }[]; links: {label: string; href: string}[]; code?: string };
export type NodeQuickStartCopy = { title: string; intro: string; copy: string; copied: string; copyManual: string; hint: string };
export type Guide = { eyebrow: string; title: string; description: string; notice: string; noticeText: string; contents: string; search: string; empty: string; clear: string; results: string; read: string; cards: {title: string; text: string; href: string}[]; nodeQuickStart: NodeQuickStartCopy; sections: GuideSection[] };
export const docsContentBase: Record<Language, Guide> = {
  ru: docsRu as Guide,
  "en": {
    "eyebrow": "KNOWLEDGE BASE / PEOPLE",
    "title": "Understand.\nTry it.\nTake part.",
    "description": "From your first wallet to your own node — a practical guide to PEOPLE Blockchain.",
    "notice": "Mainnet Beta",
    "noticeText": "This documentation covers the PEOPLE Mainnet Beta. PEOPLE Mainnet Beta opened on 10 December 2026: you pay in USDC or USDT on Base, and PPL are credited immediately on PEOPLE Mainnet Beta. Available operations depend on the site connection and network version. Test coins are not a promise of income.",
    "contents": "In this guide",
    "search": "Search documentation",
    "empty": "No results. Try “wallet”, “rewards” or “node”.",
    "clear": "Clear search",
    "results": "Sections found",
    "read": "Read the guide",
    "nodeQuickStart": {
      "title": "Your node — one command",
      "intro": "Install and start Docker. The command below runs a verifying follower node with persistent storage on PEOPLE Mainnet Beta. No wallet, bond or private keys are required.",
      "copy": "Copy",
      "copied": "Copied",
      "copyManual": "Select the command and copy it manually.",
      "hint": "Check: curl http://127.0.0.1:4001/health should return ok:true and chainId people-public-Mainnet Beta-v2-2026-09-30. Logs: docker logs people-node. Stop: docker stop people-node. Start again: docker start people-node. Update image: docker stop people-node && docker rm people-node, then run the command again (keep volume people-node-data)."
    },
    "cards": [
      {
        "title": "I’m getting started",
        "text": "A wallet, PPL and your first transfer",
        "href": "#start"
      },
      {
        "title": "I want to participate",
        "text": "Rewards, products and limitations",
        "href": "#earn"
      },
      {
        "title": "I’m running a node",
        "text": "Connect, verify and maintain",
        "href": "#node"
      }
    ],
    "sections": [
      {
        "id": "basics",
        "title": "How PEOPLE works",
        "lead": "A blockchain is a shared record of operations. Your wallet signs an action, nodes verify it, and validators include it in blocks.",
        "items": [
          {
            "title": "PPL is the network coin",
            "text": "PEOPLE (PPL) pays for network fees and protocol operations. Test PPL is for testing the network; holding it does not mean you have earned money."
          },
          {
            "title": "Participant, node, validator",
            "text": "A participant uses wallets and applications. A full node stores and verifies network state. A validator also produces and attests to blocks. A phone or an open browser tab does not automatically become a validator."
          },
          {
            "title": "How the network is assembled",
            "text": "Each node keeps the chain state on its own disk. Validators produce and attest to blocks; ordinary follower nodes verify everything and produce nothing. The wallet, explorer, swap and factories on this site all read that same chain — see /explorer for the live state. Fee shares, supply rules and accounting live in the protocol code, so a page on this website cannot change them."
          },
          {
            "title": "Where every fee goes",
            "text": "Every protocol fee is split by fixed shares: 30% to validators, 25% to the Community Pool, 20% to the treasury, 10% to liquidity and 15% to Growth, with 0% burned — fractional fees included. Protocol v2 applies the same shares to fractional fees, calculated in the smallest PPL units with the remainder going to validators. Contract gas is prepaid and unused gas is not refunded."
          },
          {
            "title": "Buybacks",
            "text": "100% of token and NFT launch fees (USDC/USDT) go to public PPL buybacks — including test stablecoin (tUSDC/tUSDT) fees through the StableFeeGateway. 30% of network fees go to public PPL buybacks (treasury 20% + liquidity 10%). The remaining 70% of network fees go to validators (30%), the community pool (25%) and the Growth Pool (15%). It all ultimately goes back to participants. Buybacks run on a published cadence through the 2-of-3 treasury multisig, and every purchase is visible in the explorer. Bought-back PPL is then split 30/25/20/10/15. Figures are preliminary and subject to community governance."
          },
          {
            "title": "Running a node",
            "text": "Anyone can run a follower node with one Docker command: it verifies blocks and needs no wallet, bond or private keys. A validator is a separate role: it needs its own key, a bond and coordination with the operator, produces blocks, and must stay online. A phone or an open browser tab takes part in the network but is not a validator."
          },
          {
            "title": "From signature to confirmation",
            "text": "An operation passes checks and enters a queue. Queue acceptance is not block inclusion or finality. Check the outcome in the explorer."
          }
        ],
        "links": [
          {
            "label": "Explore the network",
            "href": "/explorer"
          },
          {
            "label": "The visual explanation",
            "href": "/how-it-works"
          },
          {
            "label": "PPL tokenomics",
            "href": "/tokenomics"
          }
        ]
      },
      {
        "id": "start",
        "title": "Start with a wallet",
        "lead": "You do not need your own server to get started.",
        "items": [
          {
            "title": "01 · Create or restore a wallet",
            "text": "Open the wallet and create a new one or restore your own. Keep the recovery phrase somewhere safe outside the website. A password protects local storage; it does not replace a backup of your phrase."
          },
          {
            "title": "02 · Check the connection",
            "text": "The wallet should show Mainnet Beta status. If the network seems unavailable, wait a moment and refresh the page."
          },
          {
            "title": "03 · Get test PPL",
            "text": "If the faucet is enabled on this network, request test coins through the available interface. Limits apply. Do not buy test coins on the promise of future income."
          },
          {
            "title": "04 · Try a small transfer",
            "text": "Check the recipient, amount and fee. Leave some PPL for later operations. After sending, find the transaction ID in the explorer and check block inclusion."
          }
        ],
        "links": [
          {
            "label": "Open wallet",
            "href": "/wallet"
          },
          {
            "label": "Check fees",
            "href": "/fees"
          }
        ]
      },
      {
        "id": "earn",
        "title": "Ways to take part",
        "lead": "The network is in its test stage. These are participation mechanisms, not a promise of profit.",
        "items": [
          {
            "title": "Validation · test protocol",
            "text": "Rewards depend on validator participation and network parameters. Registration, a bond and running infrastructure are required. Account for server costs and protocol risks; there is no promised fixed yield. Running an ordinary non-validator node does not earn a reward by itself."
          },
          {
            "title": "Building products · depends on demand",
            "text": "You can test tokens, NFTs and contracts. Creating an asset does not create buyers, liquidity or profit. The protocol cannot guarantee product value or demand."
          },
          {
            "title": "Growth referrals",
            "text": "Two levels, L1 and L2. The 70/30 weights apply to an eligible settlement budget, not the amount of every transfer. Activity, participation age, maturation and caps apply. An invitation alone does not earn a payment. View and claim Growth rewards through the partner portal when you qualify."
          },
          {
            "title": "Mobile participation",
            "text": "One-tap participation sessions from your phone. Rewards depend on verified activity, not on keeping a page open or mining PPL."
          },
          {
            "title": "Proof of humanity",
            "text": "Multi-signal checks without biometrics or raw personal data stored on-chain."
          },
          {
            "title": "Participation points",
            "text": "Points set your share of Community Pool rewards from network fees. They cannot be bought or transferred."
          }
        ],
        "links": [
          {
            "label": "Learn about validators",
            "href": "#validators"
          }
        ]
      },
      {
        "id": "create",
        "title": "Build on the Mainnet Beta",
        "lead": "Choose a tool and verify the result in the explorer.",
        "items": [
          {
            "title": "Token",
            "text": "Choose issuance parameters and understand the allocation rules. The built-in token issuance mechanism allocates 10% of a new token to its community pool. This is not an automatic payment to every PPL holder or a universal rule for arbitrary Solidity contracts."
          },
          {
            "title": "NFT",
            "text": "Prepare metadata and an image, check your rights to the materials and review the fee. An available form does not mean minting is complete: a signed operation must be included in a block."
          },
          {
            "title": "Contract",
            "text": "Deployment requires PPL for gas and source review. Successful compilation is not a security audit. Test operations without real value first."
          }
        ],
        "links": [
          {
            "label": "Create a token",
            "href": "/create/token"
          },
          {
            "label": "Create an NFT",
            "href": "/create/nft"
          },
          {
            "label": "Create a contract",
            "href": "/create/contract"
          }
        ]
      },
      {
        "id": "fees",
        "title": "Where fees go",
        "lead": "A fee pays for a network operation; the transfer amount and its fee are different amounts.",
        "items": [
          {
            "title": "How protocol fees are split",
            "text": "Every protocol fee is split: 30% to validators, 25% to the community pool, 20% to the treasury, 10% to liquidity, 15% to Growth, 0% burned — including fractional fees.",
          },
          {
            "title": "Fractional fees",
            "text": "Protocol v2 applies the same shares to fractional fees, calculated in the smallest PPL units with the remainder going to validators. With no validators, their share goes to Treasury."
          },
          {
            "title": "Check before signing",
            "text": "Different operations have different prices. Contract gas is prepaid; the current mechanism does not refund unused gas on success or revert. The fees page lists the values used by the website."
          }
        ],
        "links": [
          {
            "label": "Fees and pricing",
            "href": "/fees"
          }
        ]
      },
      {
        "id": "node",
        "title": "Connect your own node",
        "lead": "The new joining path uses a ready-made Docker image and one command. No private repository access, wallet or private keys are required.",
        "items": [
          {
            "title": "01 · Prepare Docker",
            "text": "Install Docker and make sure it is running. The first verified image targets Linux amd64 (x86-64). Other platforms are not yet advertised as verified."
          },
          {
            "title": "02 · Check the panel above",
            "text": "Use the command in the panel above. It is pinned to the current PEOPLE Mainnet Beta release. Do not substitute other images or network URLs."
          },
          {
            "title": "03 · Copy and run the command",
            "text": "The command downloads a pinned image version, creates the people-node container and the persistent people-node-data volume. Network settings are fetched automatically over HTTPS and saved in the volume. Ordinary followers do not need to choose keys or edit an .env file."
          },
          {
            "title": "04 · Wait for synchronization",
            "text": "Your node connects to the archive seed, receives blocks from genesis and verifies signatures and state changes itself. Time depends on history length and your connection. The API is available only on your computer; ordinary joining does not require opening inbound ports."
          },
          {
            "title": "05 · Verify the result",
            "text": "Open http://localhost:4001/health and http://localhost:4001/chain/head. API availability alone does not prove synchronization: compare height and block data with the network. The next section covers verification and maintenance commands."
          }
        ],
        "links": [
          {
            "label": "Verification and maintenance",
            "href": "#verify"
          },
          {
            "label": "Manual build for developers",
            "href": "#node-manual"
          }
        ]
      },
      {
        "id": "verify",
        "title": "Verify and maintain your node",
        "lead": "Check synchronization, then manage the existing container. Do not repeat docker run each time you want to start your node.",
        "items": [
          {
            "title": "Check the state",
            "text": "After startup, run the commands below on your computer. /health should return JSON with ok:true. /chain/head shows your local height — compare it with the public explorer. A successful /health alone does not prove full sync. The local API has no login; ignore unrelated 401 errors on other websites."
          },
          {
            "title": "Logs, stop and restart",
            "text": "docker logs --tail 100 people-node shows recent messages. docker stop people-node shuts it down gracefully; docker start people-node starts the same container with its saved chain. Restart uses pinned settings even if the configuration server is temporarily unavailable."
          },
          {
            "title": "Keep your data",
            "text": "Keep the people-node-data volume: it contains the chain and pinned network configuration. For manual startup, preserve DATA_DIR. Do not run docker compose down -v for data you need. The /snapshot response is a state overview, not a backup. Use a separate volume for another network."
          },
          {
            "title": "Joining an older chain",
            "text": "Nodes retain a limited history window. An empty node may not catch up if early blocks have already been removed. The new v2 network has an archive mode: a dedicated node retains blocks from genesis for full verification. Enabling archive mode cannot recover previously deleted blocks."
          }
        ],
        "links": [],
        "code": "curl http://127.0.0.1:4001/health\n# {\"ok\":true,\"chainId\":\"people-public-Mainnet Beta-v2-2026-09-30\",...}\ncurl http://127.0.0.1:4001/chain/head"
      },
      {
        "id": "node-manual",
        "title": "For developers: manual build",
        "lead": "An optional path for developers with source access. Ordinary Docker users do not need this section.",
        "items": [
          {
            "title": "01 · Get the source code",
            "text": "Manual builds need repository access and an approved revision. Take CHAIN_ID, GENESIS_FAUCET_ADDRESS, BOOTSTRAP_ADDRESS, BOOTSTRAP_PEERS and fee parameters from the published v2 network configuration at https://node.peopleblockchain.network/network. Use a separate data directory for a different chain."
          },
          {
            "title": "02 · Prepare the environment",
            "text": "Use Node.js 22 and npm. In the repository you received, run the commands below. Building is required: packages load dist."
          },
          {
            "title": "03 · Prepare .env.node",
            "text": "Set PEER_ID, CHAIN_ID, GENESIS_FAUCET_ADDRESS, BOOTSTRAP_ADDRESS, BOOTSTRAP_PEERS, DATA_DIR, PORT=4001, GOSSIP_PORT=4002 and BIND_HOST=127.0.0.1 in .env.node. EXPECTED_GENESIS_HASH must match genesisHash in the public configuration; TOKEN_CREATE_MIN_FEE and NFT_MINT_MIN_FEE must match its fees. PUBLIC_GOSSIP_URL is only needed for a node accepting inbound gossip connections."
          },
          {
            "title": "04 · Use public settings only",
            "text": "GENESIS_FAUCET_ADDRESS and BOOTSTRAP_ADDRESS are public addresses. DEV_FAUCET_PRIVATE_KEY stays with the faucet and BOOTSTRAP_PRIVATE_KEY stays with the designated initial-block producer. Do not request or copy these secrets to your node."
          },
          {
            "title": "05 · Start the process",
            "text": "Save .env.node inside people-node in your people checkout and restrict file permissions. Do not enable ALLOW_FAUCET or ALLOW_DEV_ENDPOINTS on an ordinary node. Do not expose the HTTP API to the internet without agreed protection."
          }
        ],
        "links": [],
        "code": "git clone https://github.com/people-blockchain/people.git\ncd people/people-node\nnpm ci\nnpm run build\nnode --env-file=.env.node apps/node/dist/index.js"
      },
      {
        "id": "validators",
        "title": "Become a validator",
        "lead": "Run and synchronize an ordinary node first, then coordinate participation with the operator.",
        "items": [
          {
            "title": "Separate key and bond",
            "text": "Create a dedicated validator key and keep it safe. Obtain test PPL for the bond and fee, and confirm current registration parameters and the waiting period. Registration uses a signed join operation; starting a server alone does not register a validator."
          },
          {
            "title": "Enable the role",
            "text": "After registration, configure the matching VALIDATOR_ADDRESS and VALIDATOR_PRIVATE_KEY in the node environment and restart. Follow the operator’s instructions for the current network version and verify actual participation in blocks."
          },
          {
            "title": "Availability matters",
            "text": "If a selected validator goes offline, block production pauses until it is back. Plan maintenance with the operator; do not reset the chain yourself."
          }
        ],
        "links": []
      },
      {
        "id": "participation-depth",
        "title": "Participation Power and rewards",
        "lead": "How your share of the Community Pool is counted.",
        "items": [
          {
            "title": "Participation Power",
            "text": "A personal weight that sets your share of Community Pool payouts from network fees in PPL. You cannot sell or transfer it."
          },
          {
            "title": "Limits per person and epochs",
            "text": "Participation is counted in periods called epochs. Extra activity brings less and less, and each person has a hard limit, so one account cannot take the whole pool."
          },
          {
            "title": "Where the pool money comes from",
            "text": "25% of eligible network fees go to the Community Pool and are paid out each epoch to active participants who qualify."
          },
          {
            "title": "Protection from fake accounts",
            "text": "New accounts gain weight slowly, inactive ones lose it, and limits stop a group of fake accounts from earning much."
          },
          {
            "title": "When nobody qualifies",
            "text": "If no one qualifies in an epoch, nothing is paid out as free income. The pool keeps the money under the protocol rules."
          }
        ],
        "links": [
          {
            "label": "How it works",
            "href": "/how-it-works"
          }
        ]
      },
      {
        "id": "network-architecture",
        "title": "How the network works",
        "lead": "The parts of the network and the rules no one can change by hand.",
        "items": [
          {
            "title": "Consensus and validators",
            "text": "Dedicated validators create and confirm blocks. Phones and browser tabs take part in the network but are not validators."
          },
          {
            "title": "State and storage",
            "text": "Each node keeps the chain state on its own disk. Ordinary nodes may delete old blocks; validators restart from their own data folder."
          },
          {
            "title": "Fixed rules",
            "text": "Fee shares, supply rules and accounting are written into the protocol code, so a website text cannot change them."
          }
        ],
        "links": [
          {
            "label": "Run a node",
            "href": "#node"
          }
        ]
      },
      {
        "id": "product-phases",
        "title": "What you can use",
        "lead": "What already works on the Mainnet Beta and what comes next. PEOPLE Mainnet Beta opened on 10 December 2026.",
        "items": [
          {
            "title": "Available now · Mainnet Beta",
            "text": "Wallet, token and NFT factory, swaps for test PPL, contracts and fee routing."
          },
          {
            "title": "Available now · human network",
            "text": "One-tap participation from your phone, a check that you are a real person without biometrics, and participation points for your share of the Community Pool."
          },
          {
            "title": "After that · apps for everyone",
            "text": "The Hub and tools for creators, built on the same protocol."
          }
        ],
        "links": []
      },
      {
        "id": "ppl-native",
        "title": "PPL — the network coin",
        "lead": "PEOPLE (PPL) pays for network fees and protocol actions on this chain.",
        "items": [
          {
            "title": "Test coins",
            "text": "Test PPL is for trying the network. Holding test PPL does not mean profit."
          },
          {
            "title": "Fees only in PPL",
            "text": "Transfers, creating a token or NFT, and contract gas are all priced in PPL."
          }
        ],
        "links": [
          {
            "label": "Fees",
            "href": "/fees"
          }
        ]
      },
      {
        "id": "safety",
        "title": "Keep your wallet safe",
        "lead": "Whoever holds the secret can sign operations.",
        "items": [
          {
            "title": "Your recovery phrase is yours alone",
            "text": "Never send your phrase, private key or password to support, a chat, a website form or a repository. A public address and transaction ID are enough to investigate an operation."
          },
          {
            "title": "Before signing",
            "text": "Check the domain, network, recipient, amount and purpose. Try a small amount first. A blockchain does not provide the usual cancellation of an accidental transfer."
          },
          {
            "title": "If you lose access",
            "text": "Look for your own backup of the phrase or key. A website password and chain data cannot recover a lost private key. Do not trust offers to “recover” it for a fee."
          }
        ],
        "links": []
      },
      {
        "id": "help",
        "title": "Common questions",
        "lead": "What to check when something does not work.",
        "items": [
          {
            "title": "Network unavailable",
            "text": "The site cannot reach the network right now. Wait and refresh the page. Do not re-enter secrets into third-party services."
          },
          {
            "title": "I sent a transfer but the balance did not change",
            "text": "Check the transaction ID, block inclusion and network state in the explorer. Check the address and selected network. Do not send a duplicate transfer before finding out what happened to the first."
          },
          {
            "title": "New blocks stopped appearing",
            "text": "Connectivity or an unavailable selected validator may be responsible. Report the observed height and time to the operator. Do not delete node data to try to fix a halt."
          },
          {
            "title": "What to include in a support report",
            "text": "Page address, error text, time, public address and transaction ID. Node operators can add the code SHA, CHAIN_ID and height. Remove secrets from logs; do not send your .env file."
          }
        ],
        "links": []
      }
    ]
  },
  es: docsEs as Guide,
  pt: docsPt as Guide,
  fr: docsFr as Guide,
  de: docsDe as Guide,
  it: docsIt as Guide,
  tr: docsTr as Guide,
  vi: docsVi as Guide,
  id: docsId as Guide,
  zh: docsZh as Guide,
  ar: docsAr as Guide,
};

export const docsContent: Record<Language, Guide> = new Proxy(
  docsContentBase as unknown as Record<Language, Guide>,
  {
    get: (_target, prop: string) =>
      resolveLocaleCopy("docs", prop as Language, docsContentBase as Record<Language, Guide>),
  },
);
export function searchSections(sections: GuideSection[], query: string): GuideSection[] {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return sections.filter(section => {
    const text = [section.title, section.lead, ...section.items.flatMap(item => [item.title, item.text]), section.code ?? ""].join(" ").toLocaleLowerCase();
    return words.every(word => text.includes(word));
  });
}
