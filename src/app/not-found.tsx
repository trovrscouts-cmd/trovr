import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0D1F0F] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl mb-6">🏏</div>
        <h1 className="text-5xl font-heading font-bold text-white mb-4">Bowled Out</h1>
        <p className="text-[#8B949E] text-lg mb-8">This page doesn't exist — you've played an air shot. Let's get you back to the crease.</p>
        <Link href="/">
          <button className="px-8 py-4 bg-[#FF6B1A] hover:bg-[#FF6B1A]/90 text-white font-bold rounded-xl transition-all">
            Back to Home
          </button>
        </Link>
      </div>
    </div>
  );
}
