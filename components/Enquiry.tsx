import EnquiryForm from "./EnquiryForm";

// The contact page's message form, set like the booking section on the home page: forest-night, with
// the form's frame centred. The FAQ follows on the same background, as it does after booking.
export default function Enquiry() {
  return (
    <section id="enquiry" className="scroll-mt-header-compact bg-forest-night">
      <div className="container-fill py-section">
        <EnquiryForm />
      </div>
    </section>
  );
}
