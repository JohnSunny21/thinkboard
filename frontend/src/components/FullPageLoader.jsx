const FullPageLoader = ({ message = "Loading..." }) => {
  return (
    <main
      className="min-h-screen flex items-center justify-center bg-base-200"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="loading loading-spinner loading-lg text-primary" />

        <p className="text-sm text-base-content/60">{message}</p>
      </div>
    </main>
  );
};

export default FullPageLoader;
