"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Layout } from "@/components/layout";
import { StorefrontPageBanner } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { systemApi } from "@/lib/api/system";
import { Loader2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      await systemApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        subject: subject.trim(),
        message: message.trim(),
      });
      toast.success("Message sent — our Tokyo beauty advisors will reply within 24 hours.");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err: any) {
      toast.error(err?.message || "Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <StorefrontPageBanner
        pageKey="contact"
        defaultTitle="Get in Touch with Our Tokyo Beauty Advisors"
        defaultSubtitle="Personalized skincare consultations, batch code authenticity checks, and dedicated WhatsApp support."
        defaultBadge="お問い合わせ · Live Support"
        centered
      />
      <div className="container-lux max-w-2xl py-14">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">We'd love to hear from you</h1>
        <form className="surface-card mt-8 space-y-4 p-8" onSubmit={handleSubmit}>
          <div>
            <Label htmlFor="c-name">Name</Label>
            <Input
              id="c-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 rounded-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="c-email">Email</Label>
              <Input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 rounded-full"
              />
            </div>
            <div>
              <Label htmlFor="c-phone">Phone (Optional)</Label>
              <Input
                id="c-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-2 rounded-full"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="c-subject">Subject</Label>
            <Input
              id="c-subject"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Order inquiry, routine advice, or batch check"
              className="mt-2 rounded-full"
            />
          </div>
          <div>
            <Label htmlFor="c-msg">Message</Label>
            <Textarea
              id="c-msg"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-2 rounded-md"
            />
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full py-6 text-xs uppercase tracking-[0.2em]"
          >
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Send message"
            )}
          </Button>
        </form>
      </div>
    </Layout>
  );
}
