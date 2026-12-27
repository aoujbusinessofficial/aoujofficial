"use client";

import React, { useState } from "react";
import { RotateCcw, X, ShieldCheck, CheckCircle2, Clock, AlertCircle } from "lucide-react";

export function ReturnExchangeModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger Pill / Link */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 text-[11px] font-sans text-[#B89B68] hover:text-[#17212D] underline cursor-pointer transition-colors"
      >
        <RotateCcw size={13} />
        <span>View Refunds, Returns &amp; Exchanges Policy</span>
      </button>

      {/* Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17212D]/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#F4F0E8] max-w-2xl w-full p-6 sm:p-7 border border-[#D7D0C3] shadow-2xl relative max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#D7D0C3] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#B89B68]/15 flex items-center justify-center text-[#B89B68]">
                  <RotateCcw size={16} />
                </div>
                <div>
                  <h3
                    className="text-xl font-serif text-[#17212D]"
                    style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
                  >
                    Refunds, Returns and Exchanges
                  </h3>
                  <p className="text-[10px] text-[#B89B68] uppercase font-sans tracking-wider">
                    AOUJ Atelier Policy
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-xs uppercase font-sans tracking-widest text-[#344354] hover:text-[#B89B68] cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            {/* Policy Points */}
            <div className="space-y-5 text-xs font-sans text-[#344354] leading-relaxed">
              {/* 1. What is your Return Policy? */}
              <div className="space-y-2">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  1. What is your Return Policy?
                </h4>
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
                <p className="text-[#762F40] font-medium">
                  Note: Sale articles cannot be returned or exchanged.
                </p>
              </div>

              {/* 2. Looking to Exchange? */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  2. Looking to Exchange?
                </h4>
                <p>If you want to request an exchange, we want you to know that the process will still follow our stated Return Policy.</p>
                <p className="text-[#762F40] font-medium">Sale articles cannot be returned or exchanged.</p>
              </div>

              {/* 3. What is your Refund Policy? */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  3. What is your Refund Policy?
                </h4>
                <ul className="list-disc pl-5 space-y-1">
                  <li>If your order doesn&rsquo;t include any promotions or discounts, you will receive a full refund for the items, equal to the price shown on our website (Item&rsquo;s original price).</li>
                  <li>If your order includes promotions or discounts, the calculated price you&rsquo;ve paid for the item is adjusted accordingly. This will lead to differences in the Refund&rsquo;s amount, from the Original Cost of the items.</li>
                  <li>Should you wish to check how much is the amount of the items after the discounts, you may check your order summary under your account or through order confirmation Email.</li>
                  <li>If you are not satisfied with the items in your order and wish to return them for a refund, please follow the steps in accordance with our Return Policy. We can only process returns that adhere to this policy.</li>
                </ul>
              </div>

              {/* 4. Are custom orders refundable? */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  4. Are custom orders refundable?
                </h4>
                <p>Custom orders are non refundable/exchangeable.</p>
              </div>

              {/* 5. How to Initiate A Return/ Refund? */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  5. How to Initiate A Return/ Refund?
                </h4>
                <p>
                  <strong>Step 1:</strong> Kindly contact our Customer Service. Our friendly Customer Service Representatives will respond to your request within 24-48 hours. Depending on the cause of the return, they will provide you with Alternative Solutions that&rsquo;s catered for the issue or a RAN (RETURN AUTHORIZATION NUMBER). Ensuring that you provide all needed information on your earlier Return Request will go a long way in shortening this step.
                </p>
                <p>
                  <strong>Step 2:</strong> Upon receiving the RAN Email, print it and attach/put it inside the package with the item(s) you want to return. Ship the package back to our Warehouse (address in the RAN email). *Package your items carefully, with each item in its original perfect condition and all labels attached.
                </p>
                <p>
                  <strong>Step 3:</strong> After shipping the package, request the &ldquo;TRACKING NUMBER&rdquo; of the shipment from your Courier company. Remember to inform our Customer Service Representative via WhatsApp helpline that you&rsquo;ve shipped the package, and provide them with the &ldquo;TRACKING NUMBER&rdquo;.
                </p>
                <p>
                  <strong>Our WhatsApp Support:</strong> +92 322 6224786 (Customer Care Team)
                </p>
              </div>

              {/* 6. How long is the Processing Time for Refund? */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  6. How long is the Processing Time for Refund?
                </h4>
                <p>
                  Please be advised that Refunds will undergo 2 phases of processing before its successful transfer. The first phase happens in our INTERNAL SYSTEM, while the following phase of processing happens at your BANK or other method of payment you selected at the time of order.
                </p>
                <p>
                  Depending on their processing time, it can take a few more days for your BANK to complete the refund. Kindly allow 15 business days for the first phase to conclude, if it takes longer please contact your bank for assistance.
                </p>
              </div>

              {/* 7. What Happens After I Returned Items? */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  7. What Happens After I Returned Items?
                </h4>
                <p>
                  Within 3 business days of our warehouse receiving your return, we will be sending you an Email or WhatsApp message. This will confirm that your &ldquo;DESIRED RESOLUTION&rdquo;, whether a Refund or an Exchange/Replacement, has been processed.
                </p>
                <p>
                  In case of an Exchange/Replacement request, you would be receiving a new Order ID which you may use to monitor and track the replacement item&rsquo;s status. Exchanges work just like a new order and will also undergo the same Processing and Shipping time frame your order may have originally gone through.
                </p>
              </div>

              {/* 8. Customization, Production Errors, and Resolution Policy */}
              <div className="space-y-1.5 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  8. Customization, Production Errors, and Resolution Policy
                </h4>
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

              {/* 9. STILL HAVE QUESTIONS? */}
              <div className="space-y-1 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  9. STILL HAVE QUESTIONS?
                </h4>
                <p>Sure, no problem! Just contact our friendly Customer Services at:</p>
                <p><strong>Email:</strong> aoujbusinessofficial@gmail.com</p>
                <p><strong>Customercare:</strong> +92 322 6224786 (Customer Care Team)</p>
              </div>

              {/* 10. I have a comment/suggestion regarding your product/service */}
              <div className="space-y-1 border-t border-[#D7D0C3]/60 pt-3">
                <h4 className="font-semibold text-xs text-[#17212D] uppercase tracking-wider">
                  10. I have a comment/suggestion regarding your product/service
                </h4>
                <p>
                  We highly value any and all feedback from our customers and fans! Please don&rsquo;t hesitate in contacting our friendly Customer Service with your comments and suggestions at:
                </p>
                <p><strong>Email:</strong> aoujbusinessofficial@gmail.com</p>
                <p><strong>WhatsApp:</strong> +92 322 6224786 (Customer Care Team)</p>
              </div>
            </div>

            {/* Close Button */}
            <div className="mt-6 pt-3 border-t border-[#D7D0C3] flex justify-end">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-6 py-2.5 bg-[#17212D] text-[#F4F0E8] text-xs font-sans uppercase tracking-wider hover:bg-[#B89B68] transition-colors cursor-pointer"
              >
                Understood &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
