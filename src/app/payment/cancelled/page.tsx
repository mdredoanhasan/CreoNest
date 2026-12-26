import Link from "next/link";

export default function PaymentCancelledPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="brutal-card max-w-lg p-8 text-center">
        <h1 className="text-5xl font-black">Payment cancelled</h1>
        <p className="mt-4">Your cart is saved if you want to come back.</p>
        <Link href="/checkout" className="brutal-button mt-6 inline-flex rounded-lg px-5 py-3">Return to checkout</Link>
      </div>
    </div>
  );
}
