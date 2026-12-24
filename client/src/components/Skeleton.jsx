const Skeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="card p-5 h-24 bg-slate-200/70 dark:bg-slate-800/70" />
        ))}
      </div>
      <div className="card h-64 bg-slate-200/70 dark:bg-slate-800/70" />
    </div>
  );
};

export default Skeleton;
