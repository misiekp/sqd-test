# Hedera Mainnet Processor Setup

This project has been configured to index transactions on Hedera mainnet for a specific contract.

## Configuration Changes Made

1. **Gateway Updated**: Changed from Ethereum mainnet to Hedera mainnet archive
   - `https://v2.archive.subsquid.io/network/hedera-mainnet`

2. **RPC Endpoint**: Updated to use Hedera RPC endpoint
   - Environment variable: `RPC_HEDERA_HTTP`
   - Uses Hashio mainnet endpoint: `https://mainnet.hashio.io/api`

3. **Data Model**: Updated from `Burn` to `HederaTransaction` entity
   - Added fields: `from`, `to`, `timestamp`, `indexedAt`
   - Indexed fields: `from`, `to`

4. **Contract Indexing**: Currently indexing all transactions (filtering commented out for testing)
   - Environment variable: `CONTRACT_ADDRESS` (currently not used)

## Environment Variables Required

Create a `.env` file with the following variables:

```bash
# Hedera Mainnet RPC Endpoint
# Get a free RPC endpoint from:
# - Hashio (https://hashio.io/)
# - Arkhia (https://arkhia.io/)
# - Or use your own Hedera node
RPC_HEDERA_HTTP=https://mainnet.hashio.io/api

# Contract Address to Index
# Replace with the actual Hedera contract address you want to index
CONTRACT_ADDRESS=0xYourContractAddressHere

# Starting Block Number (required)
# Set to a specific block number to start indexing from that point
FROM_BLOCK=84800450
```

## Data Source

This processor uses both archive and RPC data sources:
- **Archive**: `https://v2.archive.subsquid.io/network/hedera-mainnet` (for historical data)
- **RPC**: `https://mainnet.hashio.io/api` (for real-time data and state queries)
- **Hybrid**: Combines archive speed with RPC real-time capabilities

## How to Use

1. **Set Environment Variables**:
   ```bash
   # Create .env file with your actual values:
   # RPC_HEDERA_HTTP=https://mainnet.hashio.io/api
   # CONTRACT_ADDRESS=0xYourActualContractAddress
   # FROM_BLOCK=84800450  # Required: starting block number
   ```

2. **Start the Processor**:
   ```bash
   npm run build
   npx sqd process
   ```

3. **Start the GraphQL API**:
   ```bash
   npx sqd serve
   ```

## GraphQL Schema

The processor now indexes `HederaTransaction` entities with the following fields:

### Field Descriptions:
- **`timestamp`**: Block timestamp from the Hedera network (when the transaction was included in a block) - stored as PostgreSQL TIMESTAMP WITH TIME ZONE
- **`indexedAt`**: Application timestamp (when this processor indexed the transaction) - stored as PostgreSQL TIMESTAMP WITH TIME ZONE
- **`from`/`to`**: Transaction addresses (indexed for efficient querying)
- **`value`**: Transaction value in wei
- **`txHash`**: Transaction hash
- **`block`**: Block number

```graphql
type HederaTransaction @entity {
  id: ID!
  block: Int!
  from: String! @index
  to: String! @index
  value: BigInt!
  txHash: String!
  timestamp: DateTime!
  indexedAt: DateTime!
}
```

## Example Queries

```graphql
# Get all transactions for a specific address
query GetTransactionsByFrom($from: String!) {
  hederaTransactions(where: { from: $from }) {
    id
    block
    to
    value
    txHash
    timestamp
    indexedAt
  }
}

# Get transactions to a specific contract
query GetTransactionsToContract($to: String!) {
  hederaTransactions(where: { to: $to }) {
    id
    block
    from
    value
    txHash
    timestamp
    indexedAt
  }
}

# Get recent transactions
query GetRecentTransactions {
  hederaTransactions(orderBy: timestamp_DESC, limit: 10) {
    id
    block
    from
    to
    value
    txHash
    timestamp
    indexedAt
  }
}

# Get transactions indexed in the last hour
query GetRecentlyIndexedTransactions {
  hederaTransactions(
    where: { indexedAt_gte: "1758635525000" }
    orderBy: indexedAt_DESC
  ) {
    id
    block
    from
    to
    value
    txHash
    timestamp
    indexedAt
  }
}
```

## Troubleshooting

### Transaction Indexing Errors

If you see errors like:
```
AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:
(0, assert_1.default)(transactionIndex === i)
```

**Cause**: This happens when using RPC endpoints with Hedera. Hedera's transaction structure doesn't match Ethereum RPC expectations.

**Solution**: Use archive data source only (which is the current configuration).

### No Transactions Being Processed

If you see "Indexed 0 Hedera transactions" in the logs:

1. **Check Block Range**: Make sure `FROM_BLOCK` is set to a recent block number
2. **Check Contract Address**: If filtering by contract, ensure the address is correct
3. **Test Without Filter**: Remove `CONTRACT_ADDRESS` to index all transactions first
4. **Check Archive Data**: Verify the Hedera archive has data for your block range

### Database Schema Issues

If you see database errors:
```bash
npx sqd migration:generate
npx sqd migration:apply
```

## Next Steps

1. Test with `FROM_BLOCK` only (no contract filter) to verify the processor works
2. Add `CONTRACT_ADDRESS` once you confirm transactions are being indexed
3. Use the GraphQL API to query indexed data
