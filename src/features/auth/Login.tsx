        </div>
      </div>
      <div className="access">
        <div className="circle">
          <Wallet />
        </div>
        <h1>Welcome to Spendly</h1>
        <p>Continue with Google to open your dashboard.</p>
        <div id="googleSlot" inert={busy} aria-busy={busy}>
          {clientId ? (
            <GoogleOAuthProvider clientId={clientId}>
              <GoogleLogin
                text="continue_with"
                onSuccess={({ credential }) =>
                  credential
                    ? open(credential)
                    : set("Missing Google credential")
                }
                onError={() => set("Google sign-in failed.")}
              />
            </GoogleOAuthProvider>
          ) : (
            <button disabled>Continue with Google</button>
          )}
        </div>
        <p role="status">
          {busy
            ? "Opening your dashboard…"
            : error ||
              (!clientId ? "Google sign-in requires configuration." : "")}
        </p>
      </div>
    </section>
  );
}
