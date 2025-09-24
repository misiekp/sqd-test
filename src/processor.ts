import {assertNotNull} from '@subsquid/util-internal'
import {
    BlockHeader,
    DataHandlerContext,
    EvmBatchProcessor,
    EvmBatchProcessorFields,
    Log as _Log,
    Transaction as _Transaction,
} from '@subsquid/evm-processor'

export const processor = new EvmBatchProcessor()
    // Lookup archive by the network name in Subsquid registry
    // See https://docs.subsquid.io/evm-indexing/supported-networks/
    .setGateway('https://v2.archive.subsquid.io/network/hedera-mainnet')
    // Chain RPC endpoint is required for
    //  - indexing unfinalized blocks https://docs.subsquid.io/basics/unfinalized-blocks/
    //  - querying the contract state https://docs.subsquid.io/evm-indexing/query-state/
    // .setRpcEndpoint({
    //     // Set the URL via .env for local runs or via secrets when deploying to Subsquid Cloud
    //     // https://docs.subsquid.io/deploy-squid/env-variables/
    //     // More RPC connection options at https://docs.subsquid.io/evm-indexing/configuration/initialization/#set-data-source
    //     url: assertNotNull(process.env.RPC_HEDERA_HTTP, 'No Hedera RPC endpoint supplied'),
    //     rateLimit: 10
    // })
    .setFinalityConfirmation(0)
    .setFields({
        transaction: {
            from: true,
            to: true,
            value: true,
            hash: true,
        },
        block: {
            timestamp: true,
        },
    })
    .setBlockRange({
        from: parseInt(assertNotNull(process.env.FROM_BLOCK, 'No FROM_BLOCK supplied')),
    })
    .addTransaction({
        // Index all transactions first to test the processor
        // Later you can filter by specific contract address
        to: [assertNotNull(process.env.CONTRACT_ADDRESS, 'No contract address supplied')],
    })

export type Fields = EvmBatchProcessorFields<typeof processor>
export type Block = BlockHeader<Fields>
export type Log = _Log<Fields>
export type Transaction = _Transaction<Fields>
export type ProcessorContext<Store> = DataHandlerContext<Store, Fields>
