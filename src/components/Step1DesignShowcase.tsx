"use client";

import React, { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  Input,
  Modal,
  RacingDivider,
  SectionTag,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { BrandLogo } from "@/components/layout";

/**
 * Interactive Step 1 verification showcase for all reusable design-system components.
 * This will be replaced by the full Home page in Step 5 & Step 6.
 */
export function Step1DesignShowcase() {
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleName, setSampleName] = useState("");
  const [sampleTransmission, setSampleTransmission] = useState("automatic");
  const [sampleNotes, setSampleNotes] = useState("");
  const [showValidationError, setShowValidationError] = useState(false);

  return (
    <div className="bg-brand-white">
      {/* Intro Banner */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <SectionTag tone="red">Step 1 · Design System</SectionTag>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold italic uppercase tracking-tight text-brand-black">
              S&amp;H Auto Finder <span className="text-brand-red">UI Kit</span>
            </h1>
            <p className="max-w-2xl text-sm sm:text-base text-brand-muted">
              Brand tokens, racing-inspired slanted components, and shared mobile-first layout
              built from the official S&amp;H Auto Finder logo.
            </p>
          </div>

          <div className="flex items-center gap-4 border border-brand-gray-border bg-brand-gray p-4">
            <BrandLogo size="lg" framed />
            <div className="space-y-1 text-xs">
              <p className="font-display text-base font-bold italic uppercase text-brand-black">
                Brand Palette
              </p>
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 bg-brand-black border border-brand-black/20" />
                <span>#0A0A0A</span>
                <span className="h-4 w-4 bg-brand-red" />
                <span>#E10600</span>
                <span className="h-4 w-4 bg-brand-gray border border-brand-black/20" />
                <span>#F4F4F4</span>
              </div>
            </div>
          </div>
        </div>

        <RacingDivider className="mt-8" />
      </section>

      {/* Buttons, Badges & Section Tags (Gray Alternating Section) */}
      <section className="bg-brand-gray py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Buttons */}
          <div className="space-y-4">
            <SectionTag>Buttons</SectionTag>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" size="lg">
                Primary Red (LG)
              </Button>
              <Button variant="secondary" size="md">
                Secondary Black (MD)
              </Button>
              <Button variant="outline" size="md">
                Outline Button
              </Button>
              <Button variant="primary" size="sm" isLoading>
                Loading
              </Button>
            </div>
          </div>

          {/* Status Badges */}
          <div className="space-y-4">
            <SectionTag tone="red">Vehicle Status Badges</SectionTag>
            <div className="flex flex-wrap items-center gap-3">
              <Badge status="available" />
              <Badge status="reserved" />
              <Badge status="sold" />
              <Badge status="rented" />
            </div>
          </div>

          {/* Cards */}
          <div className="space-y-4">
            <SectionTag>Cards</SectionTag>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card surface="white" interactive accentTop>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold italic uppercase text-brand-black">
                    White Interactive Card
                  </h2>
                  <Badge status="available" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-brand-muted">
                    Used on alternating light-gray sections for vehicle previews and feature
                    highlights.
                  </p>
                </CardContent>
                <CardFooter>
                  <span className="font-display text-xl font-bold italic text-brand-red">
                    GMD 850,000
                  </span>
                  <Button variant="secondary" size="sm">
                    Action
                  </Button>
                </CardFooter>
              </Card>

              <Card surface="white" accentTop>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold italic uppercase text-brand-black">
                    Rental Status Card
                  </h2>
                  <Badge status="rented" />
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-brand-muted">
                    Demonstrates brand red reserved exclusively for prices, badges, buttons, and
                    highlights.
                  </p>
                </CardContent>
                <CardFooter>
                  <span className="font-display text-xl font-bold italic text-brand-red">
                    GMD 3,500 / day
                  </span>
                  <Button variant="outline" size="sm">
                    Details
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Form Inputs, Modal & Toast (White Section) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Form Controls */}
          <Card surface="gray" className="p-6 space-y-4">
            <SectionTag>Form Controls</SectionTag>
            <Input
              label="Full Name"
              required
              placeholder="e.g. Lamin Jallow"
              value={sampleName}
              onChange={(e) => {
                setSampleName(e.target.value);
                if (showValidationError) setShowValidationError(false);
              }}
              error={
                showValidationError && !sampleName.trim()
                  ? "Please enter a name to test validation."
                  : undefined
              }
              helperText="Supports required indicators, helper text, and error messages."
            />
            <Select
              label="Transmission"
              value={sampleTransmission}
              onChange={(e) => setSampleTransmission(e.target.value)}
              options={[
                { value: "automatic", label: "Automatic" },
                { value: "manual", label: "Manual" },
              ]}
            />
            <Textarea
              label="Notes"
              placeholder="Type sample enquiry notes..."
              value={sampleNotes}
              onChange={(e) => setSampleNotes(e.target.value)}
              rows={3}
            />
            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowValidationError(true)}
              >
                Test Validation Error
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSampleName("");
                  setSampleNotes("");
                  setShowValidationError(false);
                }}
              >
                Reset Fields
              </Button>
            </div>
          </Card>

          {/* Modal & Toast Triggers */}
          <Card surface="white" className="p-6 space-y-6">
            <div className="space-y-2">
              <SectionTag tone="red">Modal &amp; Toast Feedback</SectionTag>
              <p className="text-sm text-brand-muted">
                Test the accessible Modal dialog (Escape or backdrop to close) and Toast
                notifications.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setModalOpen(true)}>
                Open Sample Modal
              </Button>
              <Button
                variant="primary"
                onClick={() =>
                  toast({
                    variant: "success",
                    title: "Request Saved",
                    description: "Sample success toast notification.",
                  })
                }
              >
                Success Toast
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  toast({
                    variant: "error",
                    title: "Validation Error",
                    description: "Sample error toast notification.",
                  })
                }
              >
                Error Toast
              </Button>
            </div>
          </Card>
        </div>
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Modal Dialog"
        description="Press Escape, click outside, or use the buttons below to close."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                toast({
                  variant: "info",
                  title: "Modal Confirmed",
                  description: "You confirmed the sample Step 1 modal.",
                });
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-brand-muted leading-relaxed">
          This reusable modal component includes keyboard Escape support, backdrop dismissal,
          body scroll locking, and the S&amp;H Auto Finder racing accent bar.
        </p>
      </Modal>
    </div>
  );
}
