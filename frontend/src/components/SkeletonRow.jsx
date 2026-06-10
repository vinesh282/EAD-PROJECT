const SkeletonRow = () => {
  return (
    <div className="flex items-center justify-between p-4 bg-surface-card border border-border rounded-2xl mb-3 animate-pulse">
      <div className="flex items-center gap-4">
        {/* Icon Circle */}
        <div className="w-12 h-12 rounded-xl bg-border/50 shrink-0"></div>
        
        {/* Text Lines */}
        <div className="space-y-2">
          <div className="w-32 sm:w-48 h-4 bg-border/50 rounded-md"></div>
          <div className="w-20 sm:w-24 h-3 bg-border/50 rounded-md"></div>
        </div>
      </div>
      
      {/* Amount Rectangle */}
      <div className="flex flex-col items-end gap-2">
        <div className="w-16 sm:w-20 h-5 bg-border/50 rounded-md"></div>
        <div className="w-12 h-3 bg-border/50 rounded-md"></div>
      </div>
    </div>
  );
};

export default SkeletonRow;
