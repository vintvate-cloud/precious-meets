import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion, type Variants } from "framer-motion";
import { QUIZ_QUESTIONS, SHARED_TABLE_AGREEMENTS, type QuizQuestion } from "@/lib/quiz-data";
import { calculateSocialProfile } from "@/lib/scoring-engine";
import { setPendingKycFiles } from "@/lib/pending-kyc-memory";
import { BrandLogo } from "@/components/BrandLogo";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  RefreshCcw,
  ShieldCheck,
  User,
  Phone,
  MapPin,
  Mail,
  UploadCloud,
  FileText,
  CheckCircle2,
  Trash2,
  Image as ImageIcon,
  Loader2,
  Camera,
  Instagram,
  Linkedin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { QuizTableAtmosphere } from "@/components/quiz/QuizTableAtmosphere";

export const Route = createFileRoute("/quiz/")({
  head: () => ({
    meta: [
      { title: "Social Discovery Quiz & Table Reservation | Precious Meets" },
      {
        name: "description",
        content: "Discover your conversational archetype, verified with 100% Offline Aadhaar for safe, curated dining in Delhi NCR.",
      },
    ],
  }),
  component: QuizPage,
});

const LOCAL_STORAGE_KEY = "precious_meets_quiz_answers";
const LOCAL_STORAGE_CONTACT_KEY = "precious_meets_user_contact";

// Total steps = 9 quiz questions + 1 final contact page breaker step
const TOTAL_STEPS = QUIZ_QUESTIONS.length + 1; // 10 steps

// Options Stagger Animation Variants
const optionsContainerVariants: Variants = {
  enter: {},
  center: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.06,
    },
  },
  exit: {},
};

export function QuizPage() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const currentIndexRef = useRef(currentIndex);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [isAutoAdvancing, setIsAutoAdvancing] = useState(false);

  // Keep ref up to date for popstate history listener
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Motion variants with optical blur and spring physics
  const questionMorphVariants: Variants = useMemo(
    () => ({
      enter: (dir: number) => ({
        opacity: 0,
        y: shouldReduceMotion ? 0 : dir > 0 ? 26 : -26,
        scale: shouldReduceMotion ? 1 : 0.985,
        filter: shouldReduceMotion ? "none" : "blur(8px)",
      }),
      center: {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        transition: {
          y: { type: "spring" as const, stiffness: 300, damping: 28 },
          scale: { type: "spring" as const, stiffness: 300, damping: 28 },
          opacity: { duration: 0.34, ease: [0.16, 1, 0.3, 1] },
          filter: { duration: 0.28, ease: "easeOut" as const },
        },
      },
      exit: (dir: number) => ({
        opacity: 0,
        y: shouldReduceMotion ? 0 : dir > 0 ? -22 : 22,
        scale: shouldReduceMotion ? 1 : 0.985,
        filter: shouldReduceMotion ? "none" : "blur(6px)",
        transition: {
          duration: 0.22,
          ease: [0.4, 0, 1, 1],
        },
      }),
    }),
    [shouldReduceMotion]
  );

  const optionItemVariants: Variants = useMemo(
    () => ({
      enter: {
        opacity: 0,
        y: shouldReduceMotion ? 0 : 12,
        scale: shouldReduceMotion ? 1 : 0.985,
      },
      center: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          type: "spring" as const,
          stiffness: 340,
          damping: 26,
        },
      },
      exit: {
        opacity: 0,
        y: shouldReduceMotion ? 0 : -6,
        transition: { duration: 0.16 },
      },
    }),
    [shouldReduceMotion]
  );

  // Final Step: Basic Questions
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [email, setEmail] = useState("");
  const [aadhaarFileUrl, setAadhaarFileUrl] = useState<string | null>(null);
  const [aadhaarFileName, setAadhaarFileName] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Applicant Own Photo Upload
  const [userPhotoUrl, setUserPhotoUrl] = useState<string | null>(null);
  const [userPhotoFileName, setUserPhotoFileName] = useState<string | null>(null);
  const [isProcessingUserPhoto, setIsProcessingUserPhoto] = useState(false);
  const userPhotoInputRef = useRef<HTMLInputElement>(null);

  // Social Links
  const [instagram, setInstagram] = useState("");
  const [linkedin, setLinkedin] = useState("");

  // Our Shared Table Agreements
  const [agreedRespect, setAgreedRespect] = useState(false);
  const [agreedCancellation, setAgreedCancellation] = useState(false);
  const [agreedKycConsent, setAgreedKycConsent] = useState(false);

  // Always initialize quiz with clean empty fields for all users
  useEffect(() => {
    // Clear any previous answers and contact data so questions always start unselected
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(LOCAL_STORAGE_CONTACT_KEY);
    setAnswers({});
    setCurrentIndex(0);
    setFullName("");
    setPhone("");
    setPincode("");
    setEmail("");
    setInstagram("");
    setLinkedin("");
    setAgreedRespect(false);
    setAgreedCancellation(false);
    setAgreedKycConsent(false);
    setAadhaarFileUrl(null);
    setAadhaarFileName(null);
    setUserPhotoUrl(null);
    setUserPhotoFileName(null);

    // Set initial history state
    window.history.replaceState({ quizStep: 0 }, "");

    // Browser back button handling
    const handlePopState = (e: PopStateEvent) => {
      if (e.state && typeof e.state.quizStep === "number") {
        const nextStep = e.state.quizStep;
        setDirection(nextStep >= currentIndexRef.current ? 1 : -1);
        setCurrentIndex(nextStep);
      } else {
        navigate({ to: "/" });
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [navigate]);

  const progressPercent = Math.round(((currentIndex + 1) / TOTAL_STEPS) * 100);

  const saveAnswer = (questionId: string, value: any) => {
    const updated = { ...answers, [questionId]: value };
    setAnswers(updated);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  };

  const goToStep = (nextIndex: number) => {
    setDirection(nextIndex >= currentIndex ? 1 : -1);
    window.history.pushState({ quizStep: nextIndex }, "");
    setCurrentIndex(nextIndex);
  };

    // Auto-advance for single select options (unless option or question requires extra text input)
    const handleSingleSelect = (question: QuizQuestion, value: string) => {
      if (isAutoAdvancing) return;
      saveAnswer(question.id, value);

      const selectedOpt = question.options.find((o) => o.value === value);
      if (selectedOpt?.hasTextInput || question.extraTextField) {
        return;
      }

      setIsAutoAdvancing(true);

      // Brief highlight feedback before smoothly morphing to next step
      setTimeout(() => {
        goToStep(currentIndex + 1);
        setIsAutoAdvancing(false);
      }, 200);
    };

    // Auto-advance for 1-5 scale options
    const handleScaleSelect = (questionId: string, value: number) => {
      if (isAutoAdvancing) return;
      saveAnswer(questionId, value);
      setIsAutoAdvancing(true);

      setTimeout(() => {
        goToStep(currentIndex + 1);
        setIsAutoAdvancing(false);
      }, 200);
    };

    const handleNext = () => {
      // If still in quiz questions
      if (currentIndex < QUIZ_QUESTIONS.length) {
        const currentQ = QUIZ_QUESTIONS[currentIndex];
        if (currentQ) {
            const val = answers[currentQ.id];
            if (currentQ.type === "three_words") {
              const words = Array.isArray(val) ? val : ["", "", ""];
              if (words.some((w) => !String(w || "").trim())) {
                toast.error("Please enter three words to continue.");
                return;
              }
            } else if (currentQ.type === "multi_select") {
              const arr = Array.isArray(val) ? val : [];
              if (currentQ.isRequired && arr.length === 0) {
                toast.error("Please select at least one option to continue.");
                return;
              }
              const selectedOtherOpt = currentQ.options.find(
                (o) => o.hasTextInput && arr.includes(o.value)
              );
              if (selectedOtherOpt && !String(answers[`${currentQ.id}_other`] || "").trim()) {
                toast.error("Please specify your answer in the text box.");
                return;
              }
            } else if (currentQ.type === "single_select") {
              if (currentQ.isRequired && !val) {
                toast.error("Please select an answer to continue.");
                return;
              }
              const selectedOpt = currentQ.options.find((o) => o.value === val);
              if (selectedOpt?.hasTextInput && !String(answers[`${currentQ.id}_other`] || "").trim()) {
                toast.error("Please specify your answer in the text box.");
                return;
              }
            } else if (currentQ.isRequired && (val === undefined || val === null || val === "")) {
              toast.error("Please select an answer to continue.");
              return;
            }
          }
          goToStep(currentIndex + 1);
          return;
        }

        // If on the final contact step
        handleSubmit();
      };

      const handleBack = () => {
        if (currentIndex === 0) {
          navigate({ to: "/" });
          return;
        }

        const prev = currentIndex - 1;
        setDirection(-1);
        window.history.back();
        setCurrentIndex(prev);
      };

      const handleAadhaarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 10 * 1024 * 1024) {
          toast.error("File size is too large. Please select a document under 10MB.");
          return;
        }

        setIsProcessingFile(true);

        if (file.type.startsWith("image/")) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
              // Compress using canvas to ensure it fits comfortably in localStorage (~40-70kb)
              const MAX_DIM = 850;
              let width = img.width;
              let height = img.height;
              if (width > MAX_DIM || height > MAX_DIM) {
                if (width > height) {
                  height = Math.round((height * MAX_DIM) / width);
                  width = MAX_DIM;
                } else {
                  width = Math.round((width * MAX_DIM) / height);
                  height = MAX_DIM;
                }
              }

              const canvas = document.createElement("canvas");
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext("2d");
              if (ctx) {
                ctx.drawImage(img, 0, 0, width, height);
                const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.65);
                setAadhaarFileUrl(compressedDataUrl);
                setAadhaarFileName(file.name);
                toast.success("Aadhaar card image attached successfully!");
              } else {
                setAadhaarFileUrl(event.target?.result as string);
                setAadhaarFileName(file.name);
              }
              setIsProcessingFile(false);
            };
            img.onerror = () => {
              toast.error("Failed to process image file. Please try another image.");
              setIsProcessingFile(false);
            };
            img.src = event.target?.result as string;
          };
          reader.readAsDataURL(file);
        } else if (file.type === "application/pdf") {
          if (file.size > 3 * 1024 * 1024) {
            toast.error("PDF is larger than 3MB. Please upload a smaller PDF or an image.");
            setIsProcessingFile(false);
            return;
          }
          const reader = new FileReader();
          reader.onload = (event) => {
            setAadhaarFileUrl(event.target?.result as string);
            setAadhaarFileName(file.name);
            toast.success("Aadhaar PDF document attached successfully!");
            setIsProcessingFile(false);
          };
          reader.readAsDataURL(file);
        } else {
          toast.error("Unsupported file type. Please upload a JPG, PNG, WEBP, or PDF.");
          setIsProcessingFile(false);
        }
      };

      const handleRemoveAadhaar = () => {
        setAadhaarFileUrl(null);
        setAadhaarFileName(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      };

      const handleUserPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
          toast.error("Please upload an image file (JPG, PNG, or WEBP) for your photo.");
          return;
        }

        if (file.size > 10 * 1024 * 1024) {
          toast.error("File size is too large. Please select a photo under 10MB.");
          return;
        }

        setIsProcessingUserPhoto(true);

        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            // Compress using canvas to ensure it fits comfortably in localStorage (~40-70kb)
            const MAX_DIM = 850;
            let width = img.width;
            let height = img.height;
            if (width > MAX_DIM || height > MAX_DIM) {
              if (width > height) {
                height = Math.round((height * MAX_DIM) / width);
                width = MAX_DIM;
              } else {
                width = Math.round((width * MAX_DIM) / height);
                height = MAX_DIM;
              }
            }

            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(img, 0, 0, width, height);
              const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.72);
              setUserPhotoUrl(compressedDataUrl);
              setUserPhotoFileName(file.name);
              toast.success("Your photo attached successfully!");
            } else {
              setUserPhotoUrl(event.target?.result as string);
              setUserPhotoFileName(file.name);
            }
            setIsProcessingUserPhoto(false);
          };
          img.onerror = () => {
            toast.error("Failed to process photo. Please try another image.");
            setIsProcessingUserPhoto(false);
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      };

      const handleRemoveUserPhoto = () => {
        setUserPhotoUrl(null);
        setUserPhotoFileName(null);
        if (userPhotoInputRef.current) {
          userPhotoInputRef.current.value = "";
        }
      };

      const handleSubmit = async () => {
        if (!fullName.trim()) {
          toast.error("Please enter your full name.");
          return;
        }
        const cleanPhone = phone.replace(/\D/g, "");
        if (cleanPhone.length < 10) {
          toast.error("Please enter a valid 10-digit mobile number.");
          return;
        }
        const cleanPin = pincode.trim();
        if (cleanPin.length < 6) {
          toast.error("Please enter a valid 6-digit Pincode.");
          return;
        }
        if (!email.trim() || !email.includes("@")) {
          toast.error("Please enter a valid email address.");
          return;
        }
        if (!instagram.trim()) {
          toast.error("Please enter your Instagram handle or profile URL.");
          return;
        }
        if (!aadhaarFileUrl) {
          toast.error("Please upload your Aadhaar Card document for identity verification.");
          return;
        }
        if (!userPhotoUrl) {
          toast.error("Please upload your own photo for identity verification and table curation.");
          return;
        }
        if (!agreedRespect || !agreedCancellation || !agreedKycConsent) {
          toast.error("Please accept all required agreements and identity verification consent.");
          return;
        }

        setSubmitting(true);

        const contactData = {
          fullName: fullName.trim(),
          phone: cleanPhone,
          pincode: cleanPin,
          email: email.trim(),
          instagram: instagram.trim(),
          linkedin: linkedin.trim(),
          aadhaarFileName: aadhaarFileName || "aadhaar_card_upload",
          userPhotoFileName: userPhotoFileName || "personal_photo",
        };
        setPendingKycFiles({
          aadhaarFileUrl,
          userPhotoUrl,
        });
        localStorage.setItem(LOCAL_STORAGE_CONTACT_KEY, JSON.stringify(contactData));

        // Store real applicant contact and calculated social compatibility profile
        const profileResult = calculateSocialProfile(answers);
        profileResult.dimensions.preferredCity = "Delhi NCR";
        localStorage.setItem("precious_meets_latest_profile", JSON.stringify(profileResult));

        toast.success("Profile calculated! Curating your Delhi NCR tables...");
        navigate({ to: "/quiz/results" });
      };

      const handleReset = () => {
        if (confirm("Reset all quiz answers and start over?")) {
          localStorage.removeItem(LOCAL_STORAGE_KEY);
          localStorage.removeItem(LOCAL_STORAGE_CONTACT_KEY);
          setAnswers({});
          setDirection(-1);
          setCurrentIndex(0);
          setUserPhotoUrl(null);
          setUserPhotoFileName(null);
          setAgreedRespect(false);
          setAgreedCancellation(false);
          window.history.replaceState({ quizStep: 0 }, "");
        }
      };

      const isContactStep = currentIndex === QUIZ_QUESTIONS.length;
      const currentQ: QuizQuestion | undefined = !isContactStep
        ? QUIZ_QUESTIONS[currentIndex]
        : undefined;
      const currentVal = currentQ ? answers[currentQ.id] : undefined;

      const selectedSingleOpt =
        currentQ?.type === "single_select"
          ? currentQ.options.find((o) => o.value === currentVal)
          : undefined;

      // Next button is shown for multi_select, three_words, long_text, single_select with text inputs, or final step
      const showNextButton =
        isContactStep ||
        currentQ?.type === "multi_select" ||
      currentQ?.type === "three_words" ||
        currentQ?.type === "long_text" ||
        Boolean(selectedSingleOpt?.hasTextInput) ||
        Boolean(currentQ?.extraTextField);

      return (
        <QuizTableAtmosphere
          currentIndex={currentIndex}
          totalSteps={TOTAL_STEPS}
          direction={direction}
        >
          {/* Top Bar with Progress */}
          <header className="shrink-0 border-b border-border/70 bg-ivory/80 px-6 py-3 backdrop-blur-md">
            <div className="mx-auto flex max-w-3xl items-center justify-between">
              <button
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="transition-opacity hover:opacity-80 cursor-pointer"
              >
                <BrandLogo surface="light" size="md" showIcon={false} className="h-11" />
              </button>
              <div className="flex items-center gap-4">
                <span className="label-mono text-xs text-muted-foreground flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-amber-500 animate-pulse inline-block shadow-xs" />
                  {isContactStep ? "Seat Ready • Final Step" : `${currentIndex + 1} of ${QUIZ_QUESTIONS.length}`}
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  title="Start Over"
                  className="text-muted-foreground transition-colors hover:text-burgundy cursor-pointer"
                >
                  <RefreshCcw className="size-3.5" />
                </button>
              </div>
            </div>
            <div className="mx-auto mt-2.5 h-1.5 w-full max-w-3xl overflow-hidden rounded-full bg-sage/60">
              <motion.div
                className="h-full bg-burgundy rounded-full shadow-xs"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 25 }}
              />
            </div>
          </header>

          {/* Main View Area (Non-scrollable container with vertically centered questions) */}
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-between px-4 sm:px-6 py-4 sm:py-6 overflow-hidden">
            {/* Centered Question / Step Box with Liquid Height Morphing */}
            <motion.div
              layout
              transition={{ layout: { type: "spring", stiffness: 300, damping: 30 } }}
              className="relative my-auto w-full max-h-[calc(100vh-140px)] overflow-y-auto no-scrollbar"
            >
              <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                <motion.div
                  key={isContactStep ? "step-contact" : currentQ?.id ?? `step-${currentIndex}`}
                  custom={direction}
                  variants={questionMorphVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="w-full"
                >
                  {/* ------------------------------------------------------------- */}
                  {/* CASE A: Standard Quiz Question (Questions 1 through 9) */}
                  {/* ------------------------------------------------------------- */}
                  {!isContactStep && currentQ && (
                    <div className="space-y-4">
                      <div>
                        <motion.span
                          layoutId="quiz-category-badge"
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                          className="label-mono inline-block rounded-full bg-sage/60 px-3 py-0.5 text-[11px] font-semibold text-forest shadow-xs"
                        >
                          {currentQ.sectionTitle.toUpperCase()}
                        </motion.span>
                        <motion.h1
                          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1], delay: 0.04 }}
                          className="font-display mt-2 text-2xl sm:text-3xl lg:text-4xl leading-tight"
                        >
                          {currentQ.title}
                        </motion.h1>
                        {currentQ.subtitle && (
                          <motion.p
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.08 }}
                            className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground"
                          >
                            {currentQ.subtitle}
                          </motion.p>
                        )}
                      </div>

                      {/* Options Rendering */}
                      <div className="pt-2">
                        {/* Single Select: clicking an option automatically highlights & advances (unless text input is needed) */}
                        {currentQ.type === "single_select" && (
                      <div className="space-y-3">
                        <motion.div
                          variants={optionsContainerVariants}
                          initial="enter"
                          animate="center"
                          className={
                            currentQ.options.length > 4
                              ? "grid gap-2 sm:grid-cols-2"
                              : "grid gap-2.5"
                          }
                        >
                          {currentQ.options.map((opt) => {
                            const isSelected = currentVal === opt.value;
                            return (
                              <motion.button
                                key={opt.id}
                                type="button"
                                variants={optionItemVariants}
                                whileHover={{ scale: 1.012, y: -1 }}
                                whileTap={{ scale: 0.985 }}
                                disabled={isAutoAdvancing}
                                onClick={() => handleSingleSelect(currentQ, opt.value)}
                                className={`group flex items-start justify-between rounded-xl border p-3.5 sm:p-4 text-left transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-burgundy bg-card shadow-sm ring-1 ring-burgundy"
                                    : "border-border/80 bg-card/70 hover:border-burgundy/40 hover:bg-card"
                                }`}
                              >
                                <div className="pr-2">
                                  <p className="text-sm font-medium text-foreground transition-colors group-hover:text-burgundy">
                                    {opt.label}
                                  </p>
                                  {opt.sublabel && (
                                    <p className="mt-0.5 text-xs text-muted-foreground leading-snug">
                                      {opt.sublabel}
                                    </p>
                                  )}
                                </div>
                                <motion.div
                                  animate={
                                    isSelected
                                      ? { scale: [0.85, 1.18, 1] }
                                      : { scale: 1 }
                                  }
                                  transition={{ duration: 0.22 }}
                                  className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors mt-0.5 ${
                                    isSelected
                                      ? "border-burgundy bg-burgundy text-ivory shadow-xs"
                                      : "border-border/80 bg-background"
                                  }`}
                                >
                                  {isSelected && <Check className="size-3" />}
                                </motion.div>
                              </motion.button>
                            );
                          })}
                        </motion.div>

                        {selectedSingleOpt?.hasTextInput && (
                          <div className="rounded-xl border border-burgundy/30 bg-card p-3.5 shadow-xs">
                            <label className="block text-xs font-semibold text-foreground mb-1.5">
                              {selectedSingleOpt.label}
                            </label>
                            <input
                              type="text"
                              placeholder={selectedSingleOpt.textInputPlaceholder || "Please specify..."}
                              value={String(answers[`${currentQ.id}_other`] || "")}
                              onChange={(e) => saveAnswer(`${currentQ.id}_other`, e.target.value)}
                              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                            />
                          </div>
                        )}

                        {currentQ.extraTextField && (
                          <div className="rounded-xl border border-border/80 bg-card/80 p-3.5 shadow-xs">
                            <label className="block text-xs font-semibold text-foreground mb-1.5">
                              {currentQ.extraTextField.label}
                            </label>
                            <input
                              type="text"
                              placeholder={currentQ.extraTextField.placeholder}
                              value={String(answers[currentQ.extraTextField.id] || "")}
                              onChange={(e) =>
                                saveAnswer(currentQ.extraTextField!.id, e.target.value)
                              }
                              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Multi Select: users toggle options, Next button is provided below */}
                    {currentQ.type === "multi_select" && (
                      <div className="space-y-3">
                        <motion.div
                          variants={optionsContainerVariants}
                          initial="enter"
                          animate="center"
                          className="grid gap-2 sm:grid-cols-2"
                        >
                          {currentQ.options.map((opt) => {
                            const arr: string[] = Array.isArray(currentVal) ? currentVal : [];
                            const isSelected = arr.includes(opt.value);

                            const toggle = () => {
                              let updated = [...arr];
                              if (isSelected) {
                                updated = updated.filter((v) => v !== opt.value);
                              } else {
                                if (opt.exclusive) {
                                  updated = [opt.value];
                                } else {
                                  const exclusiveVals = currentQ.options
                                    .filter((o) => o.exclusive)
                                    .map((o) => o.value);
                                  updated = updated.filter((v) => !exclusiveVals.includes(v));
                                  if (currentQ.maxSelect && updated.length >= currentQ.maxSelect) {
                                    toast.error(
                                      `You can choose up to ${currentQ.maxSelect} ${
                                        currentQ.maxSelect === 1 ? "option" : "options"
                                      }.`
                                    );
                                    return;
                                  }
                                  updated.push(opt.value);
                                }
                              }
                              saveAnswer(currentQ.id, updated);
                            };

                            return (
                              <motion.button
                                key={opt.id}
                                type="button"
                                variants={optionItemVariants}
                                whileHover={{ scale: 1.012, y: -1 }}
                                whileTap={{ scale: 0.985 }}
                                onClick={toggle}
                                className={`flex items-center justify-between rounded-xl border p-3 text-left text-sm transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-burgundy bg-card font-medium text-foreground ring-1 ring-burgundy shadow-xs"
                                    : "border-border/80 bg-card/70 text-muted-foreground hover:border-burgundy/40 hover:bg-card hover:text-foreground"
                                }`}
                              >
                                <span className="text-xs sm:text-sm pr-2">{opt.label}</span>
                                <motion.div
                                  animate={
                                    isSelected
                                      ? { scale: [0.85, 1.15, 1] }
                                      : { scale: 1 }
                                  }
                                  transition={{ duration: 0.2 }}
                                  className={`grid size-4 shrink-0 place-items-center rounded border transition-colors ${
                                    isSelected
                                      ? "border-burgundy bg-burgundy text-ivory shadow-xs"
                                      : "border-border/80 bg-background"
                                  }`}
                                >
                                  {isSelected && <Check className="size-3" />}
                                </motion.div>
                              </motion.button>
                            );
                          })}
                        </motion.div>

                        {currentQ.options.some(
                          (o) =>
                            o.hasTextInput &&
                            Array.isArray(currentVal) &&
                            currentVal.includes(o.value)
                        ) && (
                          <div className="rounded-xl border border-burgundy/30 bg-card p-3.5 shadow-xs">
                            <label className="block text-xs font-semibold text-foreground mb-1.5">
                              {
                                currentQ.options.find(
                                  (o) =>
                                    o.hasTextInput &&
                                    Array.isArray(currentVal) &&
                                    currentVal.includes(o.value)
                                )?.label
                              }
                            </label>
                            <input
                              type="text"
                              placeholder={
                                currentQ.options.find((o) => o.hasTextInput)?.textInputPlaceholder ||
                                "Please specify..."
                              }
                              value={String(answers[`${currentQ.id}_other`] || "")}
                              onChange={(e) => saveAnswer(`${currentQ.id}_other`, e.target.value)}
                              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* 1-5 Scale (Q3: Tolerance for small talk) */}
                    {currentQ.type === "scale" && (
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.06 }}
                        className="rounded-xl border border-border/80 bg-card p-5 sm:p-6 shadow-xs space-y-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          {[1, 2, 3, 4, 5].map((num) => {
                            const isSelected = currentVal === num;
                            return (
                              <motion.button
                                key={num}
                                type="button"
                                whileHover={{ scale: 1.08 }}
                                whileTap={{ scale: 0.94 }}
                                disabled={isAutoAdvancing}
                                onClick={() => handleScaleSelect(currentQ.id, num)}
                                className={`grid size-12 sm:size-14 place-items-center rounded-full border-2 font-mono text-base sm:text-lg font-bold transition-colors cursor-pointer ${
                                  isSelected
                                    ? "border-burgundy bg-burgundy text-ivory shadow-md"
                                    : "border-border/80 bg-background text-foreground hover:border-burgundy/60 hover:bg-sage/20"
                                }`}
                              >
                                {num}
                              </motion.button>
                            );
                          })}
                        </div>
                        <div className="flex justify-between gap-4 text-[11px] sm:text-xs font-medium text-muted-foreground">
                          <span>{currentQ.scaleLabels?.left || "1"}</span>
                          <span className="text-right">{currentQ.scaleLabels?.right || "5"}</span>
                        </div>
                      </motion.div>
                    )}

                        {/* Three Words Short Answer (Q7) */ }
                    {currentQ.type === "three_words" && (
                        <motion.div
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.06 }}
                          className="rounded-xl border border-border/80 bg-card p-5 shadow-xs"
                        >
                            <div className="grid gap-3 sm:grid-cols-3">
                              {[0, 1, 2].map((idx) => {
                                const words = Array.isArray(currentVal) ? currentVal : ["", "", ""];
                                return (
                                  <div key={idx}>
                                    <label className="block text-[11px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">
                                      Word {idx + 1}
                                    </label>
                                    <input
                                      type="text"
                                      placeholder={["e.g. Curious", "e.g. Warm", "e.g. Thoughtful"][idx]}
                                      value={words[idx] || ""}
                                      onChange={(e) => {
                                        const next = [words[0] || "", words[1] || "", words[2] || ""];
                                        next[idx] = e.target.value;
                                        saveAnswer(currentQ.id, next);
                                      }}
                                      className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                                    />
                                  </div>
                                );
                              })}
                            </div>
                        </motion.div>
                      )}

                      {/* Long Text Optional (Q10) */}
                      {currentQ.type === "long_text" && (
                        <motion.div
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 320, damping: 28, delay: 0.06 }}
                          className="rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs"
                        >
                          <textarea
                            rows={3}
                            placeholder={currentQ.textPlaceholder || "Write one or two sentences..."}
                            value={typeof currentVal === "string" ? currentVal : ""}
                            onChange={(e) => saveAnswer(currentQ.id, e.target.value)}
                            className="w-full resize-none rounded-xl border border-input bg-background p-3.5 text-sm text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                          />
                        </motion.div>
                      )}

                      {/* Optional Helper Note */}
                      {currentQ.helperNote && (
                        <p className="mt-3 text-xs italic text-muted-foreground leading-relaxed">
                          {currentQ.helperNote}
                        </p>
                      )}
                    </div>
                </div>
              )}

                {/* ------------------------------------------------------------- */}
                {/* CASE B: FINAL STEP (Generous, slightly larger content)       */}
                {/* ------------------------------------------------------------- */}
                {isContactStep && (
                  <div className="w-full space-y-4 sm:space-y-5">
                    <div className="text-center space-y-1.5">
                      <motion.h1
                        initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                        className="font-display text-3xl sm:text-4xl text-foreground leading-tight"
                      >
                        Hold your seat at the <em className="italic text-burgundy">table</em>
                      </motion.h1>
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: 0.06 }}
                        className="mx-auto max-w-lg text-sm sm:text-[15px] leading-relaxed text-muted-foreground"
                      >
                        Basic details for curated table matching and 100% Offline Aadhaar verification via DigiLocker.
                      </motion.p>
                    </div>

                    {/* Generous Contact Form Card */}
                    <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-7 shadow-xs space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Full Name */}
                        <div>
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <User className="size-4 text-burgundy" /> Full Name (as per Aadhaar ID)
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Aisha Mehra"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-input bg-background py-3 px-3.5 text-sm sm:text-base text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                          />
                        </div>

                        {/* Mobile Number */}
                        <div>
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <Phone className="size-4 text-forest" /> Mobile Number
                          </label>
                          <div className="mt-1.5 flex rounded-xl border border-input bg-background overflow-hidden focus-within:border-burgundy focus-within:ring-1 focus-within:ring-burgundy">
                            <span className="flex items-center px-3.5 text-sm font-mono font-semibold bg-sage/30 text-muted-foreground border-r border-border/60">
                              +91
                            </span>
                            <input
                              type="tel"
                              maxLength={10}
                              placeholder="9876543210"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                              className="w-full py-3 px-3.5 text-sm sm:text-base text-foreground bg-transparent focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Pincode */}
                        <div>
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <MapPin className="size-4 text-ochre" /> Delhi NCR Pincode
                          </label>
                          <input
                            type="text"
                            maxLength={6}
                            placeholder="e.g. 110001"
                            value={pincode}
                            onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                            className="mt-1.5 w-full rounded-xl border border-input bg-background py-3 px-3.5 text-sm sm:text-base text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                          />
                        </div>

                        {/* Email */}
                        <div>
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <Mail className="size-4 text-burgundy" /> Email Address
                          </label>
                          <input
                            type="email"
                            placeholder="you@domain.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-input bg-background py-3 px-3.5 text-sm sm:text-base text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        {/* Instagram (Mandatory) */}
                        <div>
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <Instagram className="size-4 text-pink-500" />
                            <span>Instagram Handle / Profile</span>
                            <span className="text-burgundy text-xs font-bold">*</span>
                          </label>
                          <input
                            type="text"
                            placeholder="@handle or instagram.com/..."
                            value={instagram}
                            onChange={(e) => setInstagram(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-input bg-background py-3 px-3.5 text-sm sm:text-base text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                          />
                        </div>

                        {/* LinkedIn (Optional) */}
                        <div>
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <Linkedin className="size-4 text-blue-600" />
                            <span>LinkedIn Profile</span>
                          </label>
                          <input
                            type="text"
                            placeholder="linkedin.com/in/..."
                            value={linkedin}
                            onChange={(e) => setLinkedin(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-input bg-background py-3 px-3.5 text-sm sm:text-base text-foreground focus:border-burgundy focus:outline-none focus:ring-1 focus:ring-burgundy"
                          />
                        </div>
                      </div>

                      {/* Aadhaar Card Upload Field */}
                      <div className="space-y-2 pt-2 border-t border-border/70">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <ShieldCheck className="size-4 text-forest" />
                            <span>Upload Aadhaar Card (Front / Full)</span>
                            <span className="text-burgundy text-xs font-bold">*</span>
                          </label>
                          <span className="text-[11px] font-mono text-muted-foreground">
                            JPG, PNG (Max 10MB) • PDF (Max 3MB)
                          </span>
                        </div>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={handleAadhaarFileChange}
                          className="hidden"
                        />

                        {!aadhaarFileUrl ? (
                          <div
                            onClick={() => !isProcessingFile && fileInputRef.current?.click()}
                            className="group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/90 bg-muted/20 p-4 sm:p-5 text-center hover:border-burgundy/60 hover:bg-sage/10 transition-all duration-200 cursor-pointer"
                          >
                            {isProcessingFile ? (
                              <div className="flex flex-col items-center gap-2 py-2">
                                <Loader2 className="size-6 animate-spin text-burgundy" />
                                <p className="text-xs sm:text-sm font-medium text-foreground">
                                  Processing & optimizing document...
                                </p>
                              </div>
                            ) : (
                              <>
                                <div className="size-10 rounded-full bg-sage/30 flex items-center justify-center text-forest group-hover:bg-burgundy/10 group-hover:text-burgundy transition-colors">
                                  <UploadCloud className="size-5" />
                                </div>
                                <p className="mt-2 text-xs sm:text-sm font-semibold text-foreground">
                                  Click to upload Aadhaar card
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  Required for 100% offline identity verification. Stored securely.
                                </p>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-forest/30 bg-forest/5 p-3 sm:p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {aadhaarFileUrl.startsWith("data:image/") ? (
                                <div className="relative size-12 shrink-0 rounded-xl overflow-hidden border border-border shadow-xs bg-card">
                                  <img
                                    src={aadhaarFileUrl}
                                    alt="Aadhaar Preview"
                                    className="size-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="size-12 shrink-0 rounded-xl bg-burgundy/10 flex items-center justify-center text-burgundy border border-burgundy/20">
                                  <FileText className="size-6" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <CheckCircle2 className="size-3.5 text-forest shrink-0" />
                                  <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                    {aadhaarFileName || "Aadhaar_Document_Uploaded"}
                                  </p>
                                </div>
                                <p className="text-[11px] text-forest font-medium mt-0.5">
                                  ✓ Aadhaar attached for verification
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => fileInputRef.current?.click()}
                                className="h-8 px-2.5 text-xs text-foreground hover:bg-muted cursor-pointer"
                              >
                                Change
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleRemoveAadhaar}
                                className="h-8 px-2 text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
                                title="Remove file"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Personal Photo Upload Field */}
                      <div className="space-y-2 pt-2 border-t border-border/70">
                        <div className="flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground">
                            <Camera className="size-4 text-burgundy" />
                            <span>Upload Your Own Photo (Recent Portrait / Selfie)</span>
                            <span className="text-burgundy text-xs font-bold">*</span>
                          </label>
                          <span className="text-[11px] font-mono text-muted-foreground">
                            JPG, PNG (Max 10MB)
                          </span>
                        </div>

                        <input
                          ref={userPhotoInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleUserPhotoChange}
                          className="hidden"
                        />

                        {!userPhotoUrl ? (
                          <div
                            onClick={() => !isProcessingUserPhoto && userPhotoInputRef.current?.click()}
                            className="group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/90 bg-muted/20 p-4 sm:p-5 text-center hover:border-burgundy/60 hover:bg-sage/10 transition-all duration-200 cursor-pointer"
                          >
                            {isProcessingUserPhoto ? (
                              <div className="flex flex-col items-center gap-2 py-2">
                                <Loader2 className="size-6 animate-spin text-burgundy" />
                                <p className="text-xs sm:text-sm font-medium text-foreground">
                                  Processing & optimizing photo...
                                </p>
                              </div>
                            ) : (
                              <>
                                <div className="size-10 rounded-full bg-burgundy/10 flex items-center justify-center text-burgundy group-hover:bg-burgundy/20 transition-colors">
                                  <Camera className="size-5" />
                                </div>
                                <p className="mt-2 text-xs sm:text-sm font-semibold text-foreground">
                                  Click to upload your photo
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground">
                                  Clear face photo used for Aadhaar cross-verification and curated table host matching.
                                </p>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-burgundy/30 bg-burgundy/5 p-3 sm:p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative size-12 shrink-0 rounded-xl overflow-hidden border border-border shadow-xs bg-card">
                                <img
                                  src={userPhotoUrl}
                                  alt="Your Photo Preview"
                                  className="size-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <CheckCircle2 className="size-3.5 text-forest shrink-0" />
                                  <p className="text-xs sm:text-sm font-semibold text-foreground truncate">
                                    {userPhotoFileName || "Your_Photo.jpg"}
                                  </p>
                                </div>
                                <p className="text-[11px] text-burgundy font-medium mt-0.5">
                                  ✓ Your personal photo attached
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => userPhotoInputRef.current?.click()}
                                className="h-8 px-2.5 text-xs text-foreground hover:bg-muted cursor-pointer"
                              >
                                Change
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleRemoveUserPhoto}
                                className="h-8 px-2 text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
                                title="Remove photo"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Our Shared Table Pledge */}
                      <div className="rounded-2xl border border-burgundy/25 bg-sage/15 p-4 space-y-3">
                        <div>
                          <h3 className="font-display text-lg text-foreground">Our Shared Table</h3>
                          <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                            Precious Meets brings people together for friendship, conversation and shared experiences. It is not a dating or sales platform.
                          </p>
                        </div>
                        <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedRespect}
                            onChange={(e) => setAgreedRespect(e.target.checked)}
                            className="mt-0.5 size-4 rounded border-border accent-burgundy shrink-0 cursor-pointer"
                          />
                          <span className="leading-snug">{SHARED_TABLE_AGREEMENTS[0].text}</span>
                        </label>
                        <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedCancellation}
                            onChange={(e) => setAgreedCancellation(e.target.checked)}
                            className="mt-0.5 size-4 rounded border-border accent-burgundy shrink-0 cursor-pointer"
                          />
                          <span className="leading-snug">{SHARED_TABLE_AGREEMENTS[1].text}</span>
                        </label>
                        <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedKycConsent}
                            onChange={(e) => setAgreedKycConsent(e.target.checked)}
                            className="mt-0.5 size-4 rounded border-border accent-burgundy shrink-0 cursor-pointer"
                          />
                          <span className="leading-snug">
                            I consent to Precious Meets processing my uploaded identity document and portrait solely for guest verification and safety vetting.
                          </span>
                        </label>
                      </div>

                      {/* Safety Assurance */}
                      <div className="flex items-center justify-center gap-2 pt-1.5 text-xs sm:text-[13px] text-muted-foreground text-center">
                        <ShieldCheck className="size-4 text-forest shrink-0" />
                        <span>100% Offline Aadhaar verification via DigiLocker. Never spammed or sold.</span>
                      </div>
                    </div>
                  </div>
                )}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* ------------------------------------------------------------- */ }
      {/* Bottom Navigation: Back is always present; Next only when needed */ }
      {/* ------------------------------------------------------------- */ }
      <div className="mt-3 shrink-0 flex items-center justify-between border-t border-border/60 pt-3">
        <Button
          type="button"
          variant="ghost"
          onClick={handleBack}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          {currentIndex === 0 ? "Back to Home" : "Back"}
        </Button>

        {showNextButton ? (
          <Button
            type="button"
            onClick={handleNext}
            disabled={submitting}
            className="flex items-center gap-2 rounded-full bg-burgundy px-6 py-4 text-xs font-semibold uppercase tracking-wider text-ivory hover:bg-burgundy/90 shadow-xs cursor-pointer active:scale-98"
          >
            {isContactStep ? (
              <>
                <Sparkles className="size-3.5 text-ochre" />
                {submitting ? "Curating Tables..." : "Calculate My Vibe & Reveal Tables"}
              </>
            ) : currentIndex === QUIZ_QUESTIONS.length - 1 ? (
              <>
                Continue to Final Step <ArrowRight className="size-3.5" />
              </>
            ) : (
              <>
                Next <ArrowRight className="size-3.5" />
              </>
            )}
          </Button>
        ) : (
          <span className="text-[11px] text-muted-foreground/60 italic hidden sm:inline">
            Select an option to proceed
          </span>
        )}
      </div>
      </main >
    </QuizTableAtmosphere >
  );
}
