export default function Dashboard() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-serif text-white mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/5 border border-white/10 rounded-xl p-6">
          <h3 className="text-anga-dim text-[10px] uppercase tracking-widest mb-2">Welcome</h3>
          <p className="text-white">Select an option from the sidebar to start editing the website content.</p>
        </div>
      </div>
    </div>
  );
}
