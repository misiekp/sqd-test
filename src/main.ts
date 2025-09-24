import {TypeormDatabase} from '@subsquid/typeorm-store'
import {HederaTransaction} from './model'
import {processor} from './processor'

processor.run(new TypeormDatabase({supportHotBlocks: true}), async (ctx) => {
    const transactions: HederaTransaction[] = []
    const contractAddress = process.env.CONTRACT_ADDRESS
    
    for (let c of ctx.blocks) {
        for (let tx of c.transactions) {
            // decode and normalize the tx data
            transactions.push(
                new HederaTransaction({
                    id: tx.id,
                    block: c.header.height,
                    from: tx.from,
                    to: tx.to || '',
                    value: tx.value,
                    txHash: tx.hash,
                    timestamp: new Date(c.header.timestamp),
                    indexedAt: new Date(),
                })
            )
        }
    }
    
    const startBlock = ctx.blocks.at(0)?.header.height
    const endBlock = ctx.blocks.at(-1)?.header.height
    const filterInfo = contractAddress ? ` (filtered by contract ${contractAddress})` : ' (all transactions)'
    ctx.log.info(`Indexed ${transactions.length} Hedera transactions from block ${startBlock} to ${endBlock}${filterInfo}`)

    // upsert batches of entities with batch-optimized ctx.store.insert()/upsert()
    if (transactions.length > 0) {
        await ctx.store.insert(transactions)
    }
})
