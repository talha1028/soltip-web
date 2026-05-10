'use client'

import { useState, useEffect, useCallback } from 'react'
import { useWallet, useConnection } from '@solana/wallet-adapter-react'
import { Program, AnchorProvider, BN } from '@coral-xyz/anchor'
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js'
import idl from '../idl/soltip.json'

const PROGRAM_ID = new PublicKey('5HcQAfUf7TtLCHJ4Zki4h7ozD43gWwXJy5j8tUL5NemT')

function getProgram(connection: any, wallet: any) {
  const provider = new AnchorProvider(connection, wallet, { commitment: 'confirmed' })
  return new Program(idl as any, provider)
}

function getTipJarPDA(owner: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('tip_jar'), owner.toBuffer()],
    PROGRAM_ID
  )
}

export default function TipJar() {
  const { connection } = useConnection()
  const wallet = useWallet()
  const { publicKey, connected } = wallet

  const [tipJarPDA, setTipJarPDA] = useState<PublicKey | null>(null)
  const [jarExists, setJarExists] = useState(false)
  const [balance, setBalance] = useState<number | null>(null)
  const [totalReceived, setTotalReceived] = useState<number | null>(null)
  const [jarOwner, setJarOwner] = useState<PublicKey | null>(null)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)

  const fetchJarInfo = useCallback(async () => {
    if (!publicKey) return
    const [pda] = getTipJarPDA(publicKey)
    setTipJarPDA(pda)
    try {
      const program = getProgram(connection, wallet)
      const jar = await (program.account as any).tipJar.fetch(pda)
      setJarExists(true)
      setJarOwner(jar.owner)
      setTotalReceived(jar.totalReceived.toNumber() / LAMPORTS_PER_SOL)
      const lamports = await connection.getBalance(pda)
      setBalance(lamports / LAMPORTS_PER_SOL)
    } catch {
      setJarExists(false)
      setBalance(null)
      setTotalReceived(null)
      setJarOwner(null)
    }
  }, [publicKey, connection, wallet])

  useEffect(() => {
    if (connected && publicKey) {
      fetchJarInfo()
    }
  }, [connected, publicKey, fetchJarInfo])

  function showStatus(type: 'success' | 'error', msg: string) {
    setStatus({ type, msg })
    setTimeout(() => setStatus(null), 5000)
  }

  async function handleInitialize() {
    if (!publicKey) return
    setLoading(true)
    try {
      const program = getProgram(connection, wallet)
      const [pda] = getTipJarPDA(publicKey)
      await program.methods
        .initialize()
        .accounts({ tipJar: pda, owner: publicKey })
        .rpc()
      showStatus('success', 'Tip jar initialized!')
      await fetchJarInfo()
    } catch (e: any) {
      showStatus('error', e.message || 'Initialize failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleTip() {
    if (!publicKey || !tipJarPDA) return
    const sol = parseFloat(amount)
    if (!sol || sol <= 0) return showStatus('error', 'Enter valid SOL amount')
    setLoading(true)
    try {
      const program = getProgram(connection, wallet)
      const lamports = new BN(Math.floor(sol * LAMPORTS_PER_SOL))
      await program.methods
        .tip(lamports)
        .accounts({ tipJar: tipJarPDA, tipper: publicKey })
        .rpc()
      showStatus('success', `Tipped ${sol} SOL!`)
      setAmount('')
      await fetchJarInfo()
    } catch (e: any) {
      showStatus('error', e.message || 'Tip failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleWithdraw() {
    if (!publicKey || !tipJarPDA) return
    setLoading(true)
    try {
      const program = getProgram(connection, wallet)
      await program.methods
        .withdraw()
        .accounts({ tipJar: tipJarPDA, owner: publicKey })
        .rpc()
      showStatus('success', 'Withdrawn successfully!')
      await fetchJarInfo()
    } catch (e: any) {
      showStatus('error', e.message || 'Withdraw failed')
    } finally {
      setLoading(false)
    }
  }

  const isOwner = publicKey && jarOwner && publicKey.equals(jarOwner)

  if (!connected) {
    return (
      <div className="text-center py-12 text-gray-400">
        Connect wallet to use SolTip
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {status && (
        <div
          className={`p-4 rounded-lg text-sm font-medium ${
            status.type === 'success'
              ? 'bg-green-900/50 text-green-300 border border-green-700'
              : 'bg-red-900/50 text-red-300 border border-red-700'
          }`}
        >
          {status.msg}
        </div>
      )}

      {/* Initialize */}
      {!jarExists && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-2">Create Tip Jar</h2>
          <p className="text-gray-400 text-sm mb-4">Initialize your on-chain tip jar to start receiving tips.</p>
          <button
            onClick={handleInitialize}
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? 'Initializing...' : 'Initialize Tip Jar'}
          </button>
        </div>
      )}

      {/* Balance card */}
      {jarExists && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Tip Jar Stats</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Balance</p>
              <p className="text-2xl font-bold text-purple-400">
                {balance !== null ? `${balance.toFixed(4)} SOL` : '—'}
              </p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Total Received</p>
              <p className="text-2xl font-bold text-green-400">
                {totalReceived !== null ? `${totalReceived.toFixed(4)} SOL` : '—'}
              </p>
            </div>
          </div>
          {jarOwner && (
            <p className="text-xs text-gray-500 mt-3 truncate">
              Owner: {jarOwner.toBase58()}
            </p>
          )}
        </div>
      )}

      {/* Tip form */}
      {jarExists && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Send a Tip</h2>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <input
                type="number"
                min="0"
                step="0.001"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-4 py-3 pr-14 focus:outline-none focus:border-purple-500 transition-colors"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">SOL</span>
            </div>
            <button
              onClick={handleTip}
              disabled={loading || !amount}
              className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-lg transition-colors whitespace-nowrap"
            >
              {loading ? 'Sending...' : 'Send Tip'}
            </button>
          </div>
        </div>
      )}

      {/* Withdraw — owner only */}
      {jarExists && isOwner && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-2">Withdraw</h2>
          <p className="text-gray-400 text-sm mb-4">Withdraw all tips to your wallet.</p>
          <button
            onClick={handleWithdraw}
            disabled={loading || !balance}
            className="w-full bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors"
          >
            {loading ? 'Withdrawing...' : 'Withdraw All'}
          </button>
        </div>
      )}
    </div>
  )
}
