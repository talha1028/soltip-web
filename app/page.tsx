import WalletButton from '../components/WalletButton'
import TipJar from '../components/TipJar'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      {/* UMT Banner */}
      <div className="bg-gray-900 border-b border-gray-800 py-3 px-6 text-center">
        <p className="text-white font-semibold tracking-wide text-sm">
          University of Management and Technology
        </p>
      </div>

      {/* Header */}
      <header className="bg-gray-900/80 backdrop-blur border-b border-gray-800 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-sm">
              S
            </div>
            <span className="font-bold text-lg text-white">SolTip</span>
          </div>
          <WalletButton />
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-purple-600 flex items-center justify-center text-white font-bold text-2xl mx-auto mb-6">
            S
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">SolTip</h1>
          <p className="text-gray-400 text-lg mb-2">Decentralized tipping on Solana</p>
          <p className="text-gray-500 text-sm">
            Built on <span className="text-purple-400">devnet</span> · Program{' '}
            <span className="font-mono text-xs text-gray-400">5HcQ…NemT</span>
          </p>
        </div>
      </section>

      {/* Main content */}
      <main className="flex-1 px-6 pb-16">
        <div className="max-w-lg mx-auto">
          <TipJar />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-4 px-6 text-center">
        <p className="text-gray-600 text-xs">
          SolTip · University of Management and Technology · Solana Devnet
        </p>
      </footer>
    </div>
  )
}
