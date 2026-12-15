import { useState } from "react";
import { go } from "../../router";

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", mobile: "", subject: "General Inquiry", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="space-y-12 px-4 sm:px-8 py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="rounded-full bg-coral/10 border border-coral/25 px-3.5 py-1 text-xs font-bold text-coral-dark uppercase tracking-wider">
          Contact & Support
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-navy tracking-tight">
          We're Here to Help Your <span className="bg-gradient-to-r from-coral via-coral-hover to-navy bg-clip-text text-transparent">Tax Operations</span>
        </h1>
        <p className="text-sm text-navy/75">
          Have questions about file formats, custom CA volume plans, or portal schema guidelines? Reach out directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Information Card */}
        <div className="md:col-span-5 glass-panel rounded-3xl p-6 border border-navy/10 space-y-6">
          <div>
            <h3 className="text-lg font-bold text-navy">Direct Support</h3>
            <p className="text-xs text-navy/65 mt-1">Our technical and compliance specialists respond within 24 hours.</p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral shrink-0 font-bold">
                ✉️
              </div>
              <div>
                <p className="font-bold text-navy">Email Address</p>
                <p className="text-navy/65">support@gsthelper.in</p>
                <p className="text-navy/65">partnerships@gsthelper.in</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral shrink-0 font-bold">
                🏢
              </div>
              <div>
                <p className="font-bold text-navy">Support Hours</p>
                <p className="text-navy/65">Monday — Saturday: 9:30 AM to 6:30 PM IST</p>
                <p className="text-[11px] text-coral-hover font-semibold mt-0.5">Extended hours during peak filing deadlines (10th–20th of each month)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-coral/15 text-coral shrink-0 font-bold">
                🔒
              </div>
              <div>
                <p className="font-bold text-navy">Security & Privacy</p>
                <p className="text-navy/65">All communication and uploaded filings adhere to strict data privacy standards.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="md:col-span-7 glass-card rounded-3xl p-6 sm:p-8 border border-navy/10">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-coral/15 text-coral text-2xl font-bold">
                ✓
              </div>
              <h3 className="text-xl font-bold text-navy">Message Received!</h3>
              <p className="text-xs text-navy/75 max-w-sm mx-auto leading-relaxed">
                Thank you for reaching out. Our support desk will review your query and get back to you at <b>{form.email}</b> shortly.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="rounded-xl border border-navy/25 bg-white px-4 py-2 text-xs font-bold text-navy hover:bg-navy-tint hover:text-coral shadow-sm"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Tarang Srivastava"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Work Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@business.com"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Mobile Number (Optional)</label>
                  <input
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1">Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                  >
                    <option>General Inquiry</option>
                    <option>Marketplace Report Formats</option>
                    <option>CA Firm Volume Licensing</option>
                    <option>Technical Issue / Bug Report</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Your Message</label>
                <textarea
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your question or requirements..."
                  className="w-full rounded-xl border border-navy/20 bg-white px-3.5 py-2.5 text-xs text-navy placeholder-navy/45 focus:outline-none focus:border-coral focus:ring-2 focus:ring-coral/30"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-coral hover:bg-coral-hover py-3 text-xs font-bold text-white shadow-md shadow-coral/25 hover:shadow-lg transition-all"
              >
                Submit Inquiry &rarr;
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
