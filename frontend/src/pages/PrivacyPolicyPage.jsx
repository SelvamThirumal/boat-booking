export default function PrivacyPolicyPage() {
  return (
    <div className="pt-28 pb-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="frosted-card p-8 sm:p-12 space-y-6">
          <h1 className="font-display text-4xl font-bold text-slate-950">Privacy Policy</h1>
          <p className="text-xs font-semibold text-teal-700">Last Updated: November 2026 • Jack Sparrow Boating Adventure</p>
          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-2xl font-bold text-slate-950">1. Information We Collect</h2>
            <p>
              When you reserve a boat voyage, create an account, or submit an inquiry, we collect your name, email address, phone number, passenger manifest details, and payment transaction references required by marine harbour regulations.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-2xl font-bold text-slate-950">2. Payment Security</h2>
            <p>
              All online payments are processed via Razorpay using encrypted HTTPS and HMAC-SHA256 backend signature verification. Jack Sparrow Boating Adventure never stores raw debit/credit card numbers or UPI PINs on its servers.
            </p>
          </section>
          <section className="space-y-2 text-sm leading-relaxed text-slate-700">
            <h2 className="font-display text-2xl font-bold text-slate-950">3. Data Usage & Contact</h2>
            <p>
              Your booking data is used strictly for boarding manifests, PDF invoice generation, weather alerts, and customer support. For deletion requests, write to hello@azurelagoon.in.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
