const AuthCheckError = ({ onRetry }) => {
  return (
    <main className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      <section className="card bg-base-100 shadow-xl w-full max-w-md">
        <div className="card-body text-center">
          <h1 className="text-xl font-bold">Unable to verify your session</h1>

          <p className="text-base-content/60">
            We couldn't connect to the server. Check your internet connection
            and try again.
          </p>

          <button
            type="button"
            className="btn btn-primary mt-4"
            onClick={onRetry}
          >
            Try Again
          </button>
        </div>
      </section>
    </main>
  );
};

export default AuthCheckError;
