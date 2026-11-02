import { BookingStepper } from "@/features/patient/booking/components/BookingStepper";

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl mx-auto">
      <BookingStepper />
      {children}
    </div>
  );
}

