'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { QuoteState, QuoteCalculationResult, ActiveRoomType } from './types';
import Step1BHK from './Step1BHK';
import Step2Rooms from './Step2Rooms';
import Step3Package from './Step3Package';
import Step4Quote from './Step4Quote';
import { submitQuoteAction, getActiveRoomTypesAction } from '@/app/(public)/quote/actions';
import { formatReraEnquiryLocation } from '@/lib/rera/locations';

const STEPS = [
  'SERVICE TYPE',
  'BHK TYPE',
  'ROOMS TO DESIGN',
  'PACKAGE',
  'GET QUOTE'
];

const INITIAL_STATE: QuoteState = {
  serviceType: '',
  bhkType: '',
  rooms: {},
  requirements: { interior: false, exterior: false },
  packageTier: '',
  contact: { name: '', phone: '', email: '', region: '', city: '', locality: '', requirements: '', verifiedToken: '', websiteUrl: '' }
};

export default function QuoteCalculator() {
  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [state, setState] = useState<QuoteState>(INITIAL_STATE);
  const [activeRoomTypes, setActiveRoomTypes] = useState<ActiveRoomType[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [calculationResult, setCalculationResult] = useState<QuoteCalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadActiveRooms() {
      const res = await getActiveRoomTypesAction();
      if (res.success && res.activeRoomTypes) {
        setActiveRoomTypes(res.activeRoomTypes);
      }
    }
    loadActiveRooms();
  }, []);

  const updateState = (updates: Partial<QuoteState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  const validateStep = (step: number) => {
    if (step === 1) return !!state.serviceType;
    if (step === 2) return !!state.bhkType;
    if (step === 3) {
      const hasRooms = Object.values(state.rooms).some(val => val > 0);
      const hasSpaceDesc = !!state.spaceDescription?.trim();
      return hasRooms || hasSpaceDesc;
    }
    if (step === 4) return !!state.packageTier;
    return true;
  };

  const nextStep = () => {
    if (currentStep < STEPS.length && validateStep(currentStep)) {
      setDirection(1);
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await submitQuoteAction(state);
      if (!res.success) {
        setError(res.error || 'Failed to calculate quote estimate. Please try again.');
        setIsSubmitting(false);
        return;
      }
      if (res.data) {
        setCalculationResult(res.data);
      }
      setIsSubmitted(true);
    } catch (err) {
      console.error('Error submitting quote action:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0
    }),
    center: {
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0
    })
  };

  if (isSubmitted) {
    const isCommercial = state.isCommercialFlow ?? (state.bhkType === 'Commercial & Others');

    const hasValidEstimate =
      (calculationResult?.estimatedBudget != null ||
        (calculationResult?.estimatedBudgetLow != null && calculationResult?.estimatedBudgetHigh != null)) &&
      !isCommercial;

    return (
      <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-12 text-center border border-[#E8E2DA] shadow-sm">
        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-[#C8A96A]/10 text-[#C8A96A] rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
          <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl sm:text-3xl font-serif text-[#1C1C1C] mb-2 sm:mb-3">Quote Request Submitted</h2>
        <p className="text-sm sm:text-base text-[#6D6A66] max-w-lg mx-auto leading-relaxed mb-6 sm:mb-8">
          Thank you, <span className="font-semibold text-[#1C1C1C]">{state.contact.name || 'there'}</span>.
          {hasValidEstimate
            ? 'Here is your real-time calculated estimate based on active database pricing.'
            : 'Our team will review your requirements and follow up with a detailed, custom quote within 24–48 hours.'}
        </p>
        <p className="mb-5 text-sm text-[#6D6A66]">
          Service: <span className="font-semibold text-[#1C1C1C]">{state.serviceType === 'TURNKEY' ? 'Turnkey Solutions' : 'Consultancy Solutions — PMC'}</span>
          {formatReraEnquiryLocation(state.contact.region, state.contact.city, state.contact.locality) && (
            <> <span aria-hidden="true">·</span> Location: <span className="font-semibold text-[#1C1C1C]">{formatReraEnquiryLocation(state.contact.region, state.contact.city, state.contact.locality)}</span></>
          )}
        </p>

        {hasValidEstimate && calculationResult ? (
          <div className="max-w-2xl mx-auto bg-[#F8F5F1] p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl border border-[#E8E2DA] text-left mb-6 sm:mb-8 space-y-4 sm:space-y-6">
            <div>
              <div className="text-[#C8A96A] font-medium tracking-wider text-xs uppercase mb-1">Calculated Estimate</div>
              <div className="text-2xl sm:text-3xl md:text-4xl font-serif text-[#1C1C1C]">
                {calculationResult.estimatedBudget != null
                  ? formatCurrency(calculationResult.estimatedBudget)
                  : `${formatCurrency(calculationResult.estimatedBudgetLow ?? 0)} – ${formatCurrency(calculationResult.estimatedBudgetHigh ?? 0)}`}
              </div>
            </div>

            {calculationResult.breakdown && calculationResult.breakdown.length > 0 && (
              <div className="pt-4 border-t border-[#E8E2DA] space-y-3">
                <h4 className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider">Itemized Cost Breakdown</h4>
                <ul className="space-y-2">
                  {calculationResult.breakdown.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-xs sm:text-sm gap-2">
                      <span className="text-[#6D6A66]">{item.label}</span>
                      <span className="font-medium text-[#1C1C1C] shrink-0">{formatCurrency(item.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : isCommercial ? (
          <div className="max-w-2xl mx-auto bg-[#F8F5F1] p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl border border-[#E8E2DA] text-left mb-6 sm:mb-8 space-y-3">
            <h3 className="text-xs font-bold text-[#C8A96A] tracking-wider uppercase mb-2">Submitted Qualification Details</h3>
            <div className="space-y-2 text-xs sm:text-sm text-[#1C1C1C]">
              <div className="flex justify-between border-b border-[#E8E2DA] pb-2 gap-2">
                <span className="text-[#6D6A66]">Property Type</span>
                <span className="font-semibold text-right">{state.bhkType}</span>
              </div>
              {state.businessType && (
                <div className="flex justify-between border-b border-[#E8E2DA] pb-2 gap-2">
                  <span className="text-[#6D6A66]">Business / Space Type</span>
                  <span className="font-semibold text-right">{state.businessType}</span>
                </div>
              )}
              {state.approxAreaSqft && (
                <div className="flex justify-between border-b border-[#E8E2DA] pb-2 gap-2">
                  <span className="text-[#6D6A66]">Approximate Area</span>
                  <span className="font-semibold text-right">{state.approxAreaSqft} sq ft</span>
                </div>
              )}
              {state.budgetRangeLabel && (
                <div className="flex justify-between border-b border-[#E8E2DA] pb-2 gap-2">
                  <span className="text-[#6D6A66]">Rough Budget Range</span>
                  <span className="font-semibold text-right">{state.budgetRangeLabel}</span>
                </div>
              )}
              {(state.spaceDescription || state.description) && (
                <div className="pt-1">
                  <span className="text-[#6D6A66] block mb-1">Description</span>
                  <p className="font-medium text-[#1C1C1C] whitespace-pre-wrap">
                    {state.spaceDescription || state.description}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : null}

        <h4 className="text-xs font-bold text-[#1C1C1C] uppercase tracking-wider">
          Our Design Team will review your Selections & contact you shortly Or You can contact us on <i>9869211777</i> for more information & schedule site visit as per your convenience.
        </h4>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      {/* Progress Header */}
      <div className="mb-6 sm:mb-8 md:mb-12">
        {/* Mobile Step Indicator (< md) */}
        <div className="md:hidden space-y-3">
          <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider">
            <span className="text-[#C8A96A]">Step {currentStep} of {STEPS.length}</span>
            <span className="text-[#1C1C1C] font-bold">{STEPS[currentStep - 1]}</span>
          </div>
          {/* Step Progress Bar Track */}
          <div className="w-full bg-[#E8E2DA] h-2 rounded-full overflow-hidden flex">
            <div
              className="bg-[#C8A96A] h-full transition-all duration-300 rounded-full"
              style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Desktop Step Indicator (md+) */}
        <div className="hidden md:block">
          <div className="flex justify-between items-center gap-4 relative">
            {/* Connecting Line */}
            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-[#E8E2DA] -z-10 -translate-y-1/2" />

            {STEPS.map((label, index) => {
              const stepNumber = index + 1;
              const isActive = stepNumber === currentStep;
              const isPast = stepNumber < currentStep;

              return (
                <div key={label} className="flex flex-col items-center flex-1 z-10">
                  <div className={clsx(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors mb-3",
                    isActive ? "bg-[#C8A96A] text-white ring-4 ring-[#C8A96A]/20" :
                      isPast ? "bg-[#1C1C1C] text-white" : "bg-[#F8F5F1] text-[#6D6A66] border border-[#E8E2DA]"
                  )}>
                    {isPast ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      stepNumber
                    )}
                  </div>
                  <span className={clsx(
                    "text-xs tracking-wider font-semibold uppercase text-center",
                    isActive ? "text-[#1C1C1C]" : isPast ? "text-[#1C1C1C]" : "text-[#6D6A66]"
                  )}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Wizard Content Area */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 md:p-10 border border-[#E8E2DA] shadow-sm relative overflow-hidden min-h-[400px] sm:min-h-[480px] flex flex-col">
        <div className="flex-1 relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentStep}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full"
            >
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-serif text-[#1C1C1C] mb-2">Choose your service</h2>
            <p className="text-sm sm:text-base text-[#6D6A66]">Select the type of support you need for your project.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {([
              { id: 'TURNKEY', title: 'Turnkey Solutions', description: 'Materials, labour charges, and consultancy services' },
              { id: 'CONSULTANCY', title: 'Consultancy Solutions', description: 'PMC (Project Management Consultancy)' },
            ] as const).map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => updateState({ serviceType: service.id })}
                aria-pressed={state.serviceType === service.id}
                className={clsx(
                  'min-h-32 rounded-xl border-2 p-5 text-left transition-all cursor-pointer',
                  state.serviceType === service.id ? 'border-[#C8A96A] bg-[#C8A96A]/5' : 'border-[#E8E2DA] hover:border-[#C8A96A]/50'
                )}
              >
                <span className="block text-lg font-semibold text-[#1C1C1C]">{service.title}</span>
                <span className="mt-2 block text-sm text-[#6D6A66]">{service.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {currentStep === 2 && (
                <Step1BHK
                  state={state}
                  updateState={updateState}
                  activeRoomTypes={activeRoomTypes}
                />
              )}
      {currentStep === 3 && (
                <Step2Rooms
                  state={state}
                  updateState={updateState}
                  activeRoomTypes={activeRoomTypes}
                />
              )}
      {currentStep === 4 && <Step3Package state={state} updateState={updateState} />}
      {currentStep === 5 && (
                <Step4Quote
                  state={state}
                  updateState={updateState}
                  onSubmit={handleSubmit}
                  isSubmitting={isSubmitting}
                  error={error}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="mt-8 sm:mt-12 flex items-center justify-between pt-4 sm:pt-6 border-t border-[#E8E2DA] gap-4 pb-[env(safe-area-inset-bottom,0px)]">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1 || isSubmitting}
            className={clsx(
              "flex items-center justify-center gap-1.5 font-medium px-4 py-3 min-h-[44px] rounded-lg transition-colors cursor-pointer text-sm sm:text-base",
              currentStep === 1 ? "opacity-0 pointer-events-none" : "text-[#6D6A66] hover:bg-[#F8F5F1]"
            )}
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>

          {currentStep < STEPS.length && (
            <button
              type="button"
              onClick={nextStep}
              disabled={!validateStep(currentStep)}
              className="flex items-center justify-center gap-2 bg-[#1C1C1C] hover:bg-black disabled:opacity-50 disabled:hover:bg-[#1C1C1C] text-white px-6 sm:px-8 py-3 min-h-[44px] rounded-lg font-medium transition-all text-sm sm:text-base cursor-pointer"
            >
              Next Step
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
