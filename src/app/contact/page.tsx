"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  Mail,
  Phone,
  MessageCircle,
  Clock,
  MapPin,
  Send,
  CheckCircle2,
  ShieldCheck,
  ChevronRight,
  HelpCircle,
  FileQuestion,
  Sparkles,
} from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("Order & Delivery Inquiry");
  const [orderNumber, setOrderNumber] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const officialEmail = "aoujbusinessofficial@gmail.com";
  const officialPhone = "+92 322 6224786";
  const advisorName = "Customer Care Team";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // 1. Save query securely via Server API
    if (isSupabaseConfigured) {
      try {
        await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            orderNumber: orderNumber.trim() || null,
            subject,
            message: message.trim(),
          }),
        });
      } catch (dbErr) {
        console.warn("Could not save inquiry:", dbErr);
      }
    }

    // 2. Also forward to official support email via background API
    try {
      await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: officialEmail,
          subject: `[AOUJ Client Inquiry] ${subject}${orderNumber ? ` - #${orderNumber}` : ""}`,
          type: "CUSTOM",
          data: {
            name,
            email,
            phone,
            orderNumber,
            subject,
            message,
          },
        }),
      });
    } catch (mailErr) {
      // Graceful fallback
    }

    setIsSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E8] text-[#17212D]">
      <AnnouncementBar />
      <Header />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-sans text-[#344354]/70 mb-8"
        >
          <Link href="/" className="hover:text-[#B89B68] transition-colors">
            Home
          </Link>
          <ChevronRight size={12} />
          <span className="text-[#17212D] font-medium">Concierge &amp; Contact</span>
        </nav>

        {/* Hero Section */}
        <div className="border-b border-[#D7D0C3]/60 pb-8 mb-12">
          <p className="text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-[0.25em] text-[#B89B68] mb-2">
            ATELIER CLIENT SERVICES &amp; RESOLUTIONS
          </p>
          <h1
            className="text-3xl sm:text-5xl text-[#17212D] font-normal tracking-tight uppercase"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            Contact &amp; Assistance
          </h1>
          <p className="mt-3 text-xs sm:text-sm font-sans text-[#344354]/80 max-w-2xl leading-relaxed">
            At AOUJ Atelier, every stitch and silhouette is crafted with unwavering dedication. If you have inquiries regarding your bespoke orders, sizing adjustments, payment verifications, or complaints, our dedicated concierge team is at your immediate service.
          </p>
        </div>

        {/* Content Grid: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* LEFT: OFFICIAL ATELIER DIRECT CHANNELS (5 COLS) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Primary Email Card */}
            <div className="p-6 bg-[#F4F0E8] border border-[#D7D0C3] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#B89B68]/15 flex items-center justify-center text-[#B89B68] shrink-0">
                  <Mail size={20} />
                </div>
                <div>
                  <h3
                    className="text-lg font-serif text-[#17212D]"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    Official Email Support
                  </h3>
                  <p className="text-[10px] font-sans text-[#B89B68] uppercase tracking-wider font-semibold">
                    Queries, Verifications &amp; Complaints
                  </p>
                </div>
              </div>

              <p className="text-xs font-sans text-[#344354]/85 leading-relaxed">
                For formal order disputes, payment receipt submissions, custom bridal queries, or feedback, you can reach out directly to our official atelier inbox:
              </p>

              <div className="p-3 bg-[#F4F0E8] border border-[#D7D0C3] flex items-center justify-between">
                <a
                  href={`mailto:${officialEmail}`}
                  className="font-mono text-xs sm:text-sm font-semibold text-[#17212D] hover:text-[#B89B68] transition-colors break-all"
                >
                  {officialEmail}
                </a>
              </div>

              <div className="text-[11px] font-sans text-[#665a4a] space-y-1">
                <p>⚡ <strong>Average Resolution Time:</strong> 12 to 24 business hours.</p>
                <p>📩 Kindly include your <strong>Order Reference Number</strong> for expedited handling.</p>
              </div>
            </div>

            {/* Instant WhatsApp Concierge Card */}
            <div className="p-6 bg-[#F4F0E8] border border-[#D7D0C3] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <MessageCircle size={20} />
                </div>
                <div>
                  <h3
                    className="text-lg font-serif text-[#17212D]"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    Live WhatsApp Concierge
                  </h3>
                  <p className="text-[10px] font-sans text-emerald-700 uppercase tracking-wider font-semibold">
                    Instant Priority Support
                  </p>
                </div>
              </div>

              <p className="text-xs font-sans text-[#344354]/85 leading-relaxed">
                Chat directly with our lead advisor, <strong>{advisorName}</strong>, to share payment transfer screenshots, discuss fabric details, or track your live parcel.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 items-center">
                <a
                  href={`https://wa.me/923226224786?text=${encodeURIComponent("Assalam o Alaikum Customer Care Team Bhai, mujhe AOUJ Atelier ke mutalliq assistance chahiye.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto flex-1 py-3 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-sans font-semibold tracking-wider uppercase transition-colors flex items-center justify-center gap-2"
                >
                  <MessageCircle size={15} />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={`tel:${officialPhone.replace(/\s+/g, "")}`}
                  className="w-full sm:w-auto py-3 px-4 border border-[#D7D0C3] hover:border-[#17212D] text-[#17212D] text-xs font-sans font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
                >
                  <Phone size={14} />
                  <span>{officialPhone}</span>
                </a>
              </div>
            </div>

            {/* Timings & Atelier Details */}
            <div className="p-5 bg-[#F4F0E8]/60 border border-[#D7D0C3]/60 text-xs font-sans space-y-3">
              <div className="flex items-start gap-2.5 text-[#344354]">
                <Clock size={16} className="text-[#B89B68] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#17212D]">Artisan Working Hours</p>
                  <p className="text-[11px] text-[#665a4a]">
                    Monday – Friday: 10:00 AM – 7:00 PM (PKT)
                    <br />
                    Saturday: 11:00 AM – 5:00 PM | Sunday: Closed for Master Weaving
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-[#344354] pt-2 border-t border-[#D7D0C3]/40">
                <MapPin size={16} className="text-[#B89B68] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#17212D]">Atelier Headquarters</p>
                  <p className="text-[11px] text-[#665a4a]">
                    AOUJ Haute Couture &amp; Heirloom House, Gujrat, Punjab, Pakistan.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: RESOLUTION & INQUIRY FORM (7 COLS) */}
          <div className="lg:col-span-7 bg-[#F4F0E8] p-6 sm:p-9 border border-[#D7D0C3]">
            <div className="border-b border-[#D7D0C3]/60 pb-4 mb-6">
              <h2
                className="text-2xl sm:text-3xl font-serif text-[#17212D]"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                Send Us A Direct Query
              </h2>
              <p className="text-xs font-sans text-[#344354]/70 mt-1">
                Fill out the form below. Your message will be routed directly to our priority support inbox at <span className="font-semibold text-[#17212D]">{officialEmail}</span>.
              </p>
            </div>

            {submitted ? (
              <div className="py-12 text-center space-y-4 animate-in fade-in">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-800 mx-auto flex items-center justify-center border border-emerald-300">
                  <CheckCircle2 size={30} />
                </div>
                <h3
                  className="text-2xl font-serif text-[#17212D]"
                  style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                >
                  Inquiry Dispatched Successfully
                </h3>
                <p className="text-xs sm:text-sm font-sans text-[#344354]/80 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong>{name}</strong>. Your query has been routed to our concierge team. You will receive an official response on your email (<strong>{email}</strong>) within 24 business hours.
                </p>
                <div className="pt-4 flex justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 bg-[#F4F0E8] border border-[#D7D0C3] text-xs font-sans uppercase tracking-widest hover:bg-[#17212D] hover:text-[#F4F0E8] transition-colors"
                  >
                    Submit Another Query
                  </button>
                  <Link
                    href="/products"
                    className="px-6 py-2.5 bg-[#17212D] text-[#F4F0E8] text-xs font-sans uppercase tracking-widest hover:bg-[#B89B68] transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-sans text-[#344354] mb-1 font-medium">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ayesha Khan"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] text-xs px-3.5 py-2.5 text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-sans text-[#344354] mb-1 font-medium">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. ayesha@example.com"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] text-xs px-3.5 py-2.5 text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-sans text-[#344354] mb-1 font-medium">
                      Mobile Number / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] text-xs px-3.5 py-2.5 text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider font-sans text-[#344354] mb-1 font-medium">
                      Order Reference (If Applicable)
                    </label>
                    <input
                      type="text"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="e.g. AOUJ-20261024-XXXX"
                      className="w-full bg-[#F4F0E8] border border-[#D7D0C3] text-xs px-3.5 py-2.5 text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-sans text-[#344354] mb-1 font-medium">
                    Query Category / Subject *
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full bg-[#F4F0E8] border border-[#D7D0C3] text-xs px-3.5 py-2.5 text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans cursor-pointer"
                  >
                    <option value="Order & Delivery Inquiry">Order &amp; Delivery Inquiry</option>
                    <option value="Payment Verification & Receipt">Payment Verification &amp; Receipt Submission</option>
                    <option value="72-Hours Exchange & Returns">72-Hours Exchange &amp; Sizing Discrepancy</option>
                    <option value="Fabric & Custom Stitching Queries">Fabric &amp; Custom Sizing Consultation</option>
                    <option value="General Feedback & Complaints">General Feedback &amp; Service Complaints</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-sans text-[#344354] mb-1 font-medium">
                    Your Message / Complaint Details *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Please describe your query in detail. Our atelier concierge will review and get back to you promptly..."
                    className="w-full bg-[#F4F0E8] border border-[#D7D0C3] text-xs p-3.5 text-[#17212D] focus:outline-none focus:border-[#B89B68] font-sans resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-[#17212D] text-[#F4F0E8] hover:bg-[#344354] text-xs font-sans font-semibold uppercase tracking-[0.2em] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <Send size={14} />
                    <span>{isSubmitting ? "Dispatching Inquiry..." : "Submit Inquiry to Concierge"}</span>
                  </button>
                </div>

                <p className="text-[10px] text-[#344354]/60 text-center font-sans">
                  🔒 Your information is confidential and strictly handled under AOUJ Atelier privacy standards.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Refunds, Returns & Exchanges Policy Section */}
        <section id="return-policy" className="mt-16 pt-12 border-t border-[#D7D0C3]">
          <div className="max-w-4xl mx-auto bg-[#F4F0E8] border border-[#D7D0C3] p-6 sm:p-10 shadow-sm">
            <div className="text-center mb-8 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#B89B68] font-sans font-semibold">
                AOUJ Atelier Policy
              </p>
              <h2
                className="text-2xl sm:text-3xl text-[#17212D] font-normal"
                style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
              >
                Refunds, Returns and Exchanges
              </h2>
            </div>

            <div className="space-y-6 text-xs sm:text-sm font-sans text-[#344354] leading-relaxed">
              <div className="space-y-2">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  1. What is your Return Policy?
                </h3>
                <p>
                  <strong>10 Days Return:</strong> If you aren&rsquo;t satisfied with the size or quality of the items you receive, you may initiate a Return Request within 10 days from the date of the item&rsquo;s arrival. All return requests are subject to evaluation and our friendly Customer Service will be glad to guide you through it.
                </p>
                <p className="font-semibold text-[#17212D]">Note:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Items should be unworn, unwashed, undamaged, and unaltered to be eligible for returns/exchanges.</li>
                  <li>To minimize inconvenience, we do not offer free return shipping. However, if you receive a product with an error caused by our company, we will cover the cost of return shipping.</li>
                  <li>We will only refund standard courier delivery charges in either scenario: when the company delivers the parcel to the customer or when the customer returns the parcel to the company.</li>
                  <li>Please note that extra charges for urgent deliveries are non-refundable. This applies to both successful deliveries to the customer and returns initiated by the customer.</li>
                  <li>We strive to ensure customer satisfaction. However, please be aware that we cannot refund courier delivery charges for returns due to personal preferences. This applies to both outbound and inbound shipping costs.</li>
                </ul>
                <p className="font-semibold text-[#17212D]">To ensure that your Return is valid and eligible for a refund:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Always process a return in accordance with our Return procedure.</li>
                  <li>We kindly request that you provide the tracking number for your return shipment to our customer service team as soon as possible.</li>
                  <li>Please take time to read through our Refund Policy, for more information on how much you may expect to receive for a return.</li>
                </ul>
                <p className="text-[#762F40] font-medium">Note: Sale articles cannot be returned or exchanged.</p>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  2. Looking to Exchange?
                </h3>
                <p>If you want to request an exchange, we want you to know that the process will still follow our stated Return Policy.</p>
                <p className="text-[#762F40] font-medium">Sale articles cannot be returned or exchanged.</p>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  3. What is your Refund Policy?
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>If your order doesn&rsquo;t include any promotions or discounts, you will receive a full refund for the items, equal to the price shown on our website (Item&rsquo;s original price).</li>
                  <li>If your order includes promotions or discounts, the calculated price you&rsquo;ve paid for the item is adjusted accordingly. This will lead to differences in the Refund&rsquo;s amount, from the Original Cost of the items.</li>
                  <li>Should you wish to check how much is the amount of the items after the discounts, you may check your order summary under your account or through order confirmation Email.</li>
                  <li>If you are not satisfied with the items in your order and wish to return them for a refund, please follow the steps in accordance with our Return Policy. We can only process returns that adhere to this policy.</li>
                </ul>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  4. Are custom orders refundable?
                </h3>
                <p>Custom orders are non refundable/exchangeable.</p>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  5. How to Initiate A Return/ Refund?
                </h3>
                <p>
                  <strong>Step 1:</strong> Kindly contact our Customer Service. Our friendly Customer Service Representatives will respond to your request within 24-48 hours. Depending on the cause of the return, they will provide you with Alternative Solutions that&rsquo;s catered for the issue or a RAN (RETURN AUTHORIZATION NUMBER). Ensuring that you provide all needed information on your earlier Return Request will go a long way in shortening this step.
                </p>
                <p>
                  <strong>Step 2:</strong> Upon receiving the RAN Email, print it and attach/put it inside the package with the item(s) you want to return. Ship the package back to our Warehouse (address in the RAN email). *Package your items carefully, with each item in its original perfect condition and all labels attached.
                </p>
                <p>
                  <strong>Step 3:</strong> After shipping the package, request the &ldquo;TRACKING NUMBER&rdquo; of the shipment from your Courier company. Remember to inform our Customer Service Representative via WhatsApp helpline that you&rsquo;ve shipped the package, and provide them with the &ldquo;TRACKING NUMBER&rdquo;.
                </p>
                <p><strong>Our WhatsApp Support:</strong> +92 322 6224786 (Customer Care Team)</p>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  6. How long is the Processing Time for Refund?
                </h3>
                <p>
                  Please be advised that Refunds will undergo 2 phases of processing before its successful transfer. The first phase happens in our INTERNAL SYSTEM, while the following phase of processing happens at your BANK or other method of payment you selected at the time of order.
                </p>
                <p>
                  Depending on their processing time, it can take a few more days for your BANK to complete the refund. Kindly allow 15 business days for the first phase to conclude, if it takes longer please contact your bank for assistance.
                </p>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  7. What Happens After I Returned Items?
                </h3>
                <p>
                  Within 3 business days of our warehouse receiving your return, we will be sending you an Email or WhatsApp message. This will confirm that your &ldquo;DESIRED RESOLUTION&rdquo;, whether a Refund or an Exchange/Replacement, has been processed.
                </p>
                <p>
                  In case of an Exchange/Replacement request, you would be receiving a new Order ID which you may use to monitor and track the replacement item&rsquo;s status. Exchanges work just like a new order and will also undergo the same Processing and Shipping time frame your order may have originally gone through.
                </p>
              </div>

              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  8. Customization, Production Errors, and Resolution Policy
                </h3>
                <p>
                  Due to the extensive bespoke services we provide encompassing highly specific variations in sizing, color, fabric selection, structural design, and styling, each garment is uniquely crafted to individual specifications. While we maintain strict quality control standards throughout our manufacturing operations, the highly individualized nature of this process means that systematic production errors or deviations may occasionally occur.
                </p>
                <p>
                  We explicitly state that the delivery of an incorrect item, or one that deviates from the requested specifications, is strictly a systematic manufacturing discrepancy and in no way constitutes a deliberate act of deception, misrepresentation, or fraud.
                </p>
                <p>
                  We stand by the integrity of our craftsmanship. In the event that a customer receives an incorrect product due to a production error on our end, the customer reserves the right to claim one of the following resolutions:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Full Refund:</strong> A complete return of the original purchase amount.</li>
                  <li><strong>Product Exchange:</strong> An exchange of the incorrect item for an alternative article.</li>
                  <li><strong>Complimentary Remake:</strong> A brand new, fully corrected version of the originally ordered article, manufactured and shipped at no additional cost to the customer.</li>
                </ul>
              </div>

              <div className="space-y-1 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  9. STILL HAVE QUESTIONS?
                </h3>
                <p>Sure, no problem! Just contact our friendly Customer Services at:</p>
                <p><strong>Email:</strong> aoujbusinessofficial@gmail.com</p>
                <p><strong>Customercare:</strong> +92 322 6224786 (Customer Care Team)</p>
              </div>

              <div className="space-y-1 border-t border-[#D7D0C3]/60 pt-4">
                <h3 className="font-semibold text-xs sm:text-sm text-[#17212D] uppercase tracking-wider">
                  10. I have a comment/suggestion regarding your product/service
                </h3>
                <p>
                  We highly value any and all feedback from our customers and fans! Please don&rsquo;t hesitate in contacting our friendly Customer Service with your comments and suggestions at:
                </p>
                <p><strong>Email:</strong> aoujbusinessofficial@gmail.com</p>
                <p><strong>WhatsApp:</strong> +92 322 6224786 (Customer Care Team)</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
