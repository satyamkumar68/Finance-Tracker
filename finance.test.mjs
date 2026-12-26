import { createServer } from 'vite'
import { test, after } from 'node:test'
import assert from 'node:assert/strict'

const server = await createServer({ server: { middlewareMode: true, watch: null }, appType: 'custom' })
after(() => server.close())
const { financeReducer: reduce } = await server.ssrLoadModule('/state/financeReducer.js')

test('transfers preserve the account total and the original balances', () => {
  const state = { accounts: [{id:'a', balance:100}, {id:'b', balance:30}] }
  const next = reduce(state, { type:'TRANSFER', payload:{from:'a', to:'b', amount:25} })
  assert.deepEqual(next.accounts.map(a => a.balance), [75,55])
  assert.deepEqual(state.accounts.map(a => a.balance), [100,30])
})

test('clearing demo transactions preserves manual entries', () => {
  const state = { transactions: [{id:1, isDemo:true}, {id:2}] }
  assert.deepEqual(reduce(state, {type:'CLEAR_DEMO_DATA'}).transactions, [{id:2}])
})

test('edits and deletes target the selected transaction', () => {
  const initial = {transactions:[{id:1,amount:10}]}
  const added = reduce(initial, {type:'ADD_TRANSACTION',payload:{id:2,amount:8}})
  const edited = reduce(added, {type:'EDIT_TRANSACTION',payload:{id:2,amount:12}})
  assert.equal(edited.transactions[0].amount, 12)
  assert.deepEqual(reduce(edited,{type:'DELETE_TRANSACTION',payload:2}), initial)
})
