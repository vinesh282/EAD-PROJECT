import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

const Pagination = ({ currentPage, totalPages, onPageChange, hasMore }) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage > 3) {
        pages.push("...");
      }

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push("...");
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div className="flex items-center justify-center gap-1.5 mt-8 mb-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous Page"
        className="p-2 rounded-xl border border-border bg-surface-card text-text-secondary hover:bg-surface-hover hover:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-4.5 h-4.5" />
      </button>

      {pages.map((page, idx) => {
        if (page === "...") {
          return (
            <div key={`ellipsis-${idx}`} className="w-9 h-9 flex items-center justify-center text-text-muted">
              <MoreHorizontal className="w-4 h-4" />
            </div>
          );
        }

        return (
          <button
            key={`page-${page}`}
            onClick={() => onPageChange(page)}
            aria-label={`Page ${page}`}
            aria-current={currentPage === page ? "page" : undefined}
            className={`min-w-[36px] h-9 px-2 rounded-xl text-sm font-medium transition-all ${
              currentPage === page
                ? "bg-primary text-white shadow-md shadow-primary/25"
                : "bg-surface-card border border-border text-text-secondary hover:bg-surface-hover hover:text-text-primary"
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasMore}
        aria-label="Next Page"
        className="p-2 rounded-xl border border-border bg-surface-card text-text-secondary hover:bg-surface-hover hover:text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-4.5 h-4.5" />
      </button>
    </div>
  );
};

export default Pagination;
