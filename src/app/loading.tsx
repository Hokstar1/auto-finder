export default function Loading() {
  return (
    <div className="bg-brand-gray min-h-[70vh] py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8 animate-pulse">
        <div className="space-y-3">
          <div className="h-5 w-32 bg-brand-black/10" />
          <div className="h-10 w-72 max-w-full bg-brand-black/15" />
          <div className="h-4 w-96 max-w-full bg-brand-black/10" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="border border-brand-gray-border bg-brand-white overflow-hidden"
            >
              <div className="aspect-[16/10] w-full bg-brand-black/10" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-24 bg-brand-black/10" />
                <div className="h-6 w-3/4 bg-brand-black/15" />
                <div className="h-4 w-full bg-brand-black/10" />
                <div className="flex items-center justify-between pt-3 border-t border-brand-gray-border">
                  <div className="h-6 w-28 bg-brand-red/20" />
                  <div className="h-8 w-24 bg-brand-black/15" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
