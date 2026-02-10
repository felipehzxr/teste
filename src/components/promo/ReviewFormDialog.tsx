import { useState } from "react";
import { Send, Star } from "lucide-react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const reviewSchema = z.object({
  rating: z.number().min(1, "Selecione uma nota").max(5),
  name: z.string().trim().min(2, "Nome deve ter pelo menos 2 caracteres").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  comment: z.string().trim().min(10, "Comentário deve ter pelo menos 10 caracteres").max(1000),
});

type ReviewFormData = z.infer<typeof reviewSchema>;

interface ReviewFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReviewFormDialog({ open, onOpenChange }: ReviewFormDialogProps) {
  const { toast } = useToast();
  const [rating, setRating] = useState(1);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof ReviewFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setRating(1);
    setHoveredRating(0);
    setName("");
    setEmail("");
    setComment("");
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const formData = { rating, name, email, comment };
    const result = reviewSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ReviewFormData, string>> = {};
      result.error.errors.forEach((err) => {
        const field = err.path[0] as keyof ReviewFormData;
        fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    setIsSubmitting(false);
    resetForm();
    onOpenChange(false);
    
    toast({
      title: "Avaliação enviada com sucesso!",
      duration: 2500,
    });
  };

  const handleCancel = () => {
    resetForm();
    onOpenChange(false);
  };

  const displayRating = hoveredRating || rating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md p-6 rounded-2xl">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-xl font-bold text-center">Sua Avaliação</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Rating */}
          <div>
            <label className="text-sm font-medium text-foreground">Nota</label>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className={`p-2 transition-transform hover:scale-110 focus:outline-none rounded-lg ${
                    star === rating ? "ring-2 ring-foreground/20" : ""
                  }`}
                >
                  <Star
                    className={`h-10 w-10 transition-colors ${
                      star <= displayRating
                        ? "fill-rating text-rating"
                        : "fill-muted-foreground/30 text-muted-foreground/30"
                    }`}
                  />
                </button>
              ))}
            </div>
            {errors.rating && (
              <p className="mt-1 text-xs text-destructive">{errors.rating}</p>
            )}
          </div>

          {/* Name */}
          <div>
            <label htmlFor="review-name" className="text-sm font-medium text-foreground">
              Nome
            </label>
            <Input
              id="review-name"
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 h-12 rounded-xl"
              maxLength={100}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="review-email" className="text-sm font-medium text-foreground">
              E-mail
            </label>
            <Input
              id="review-email"
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 h-12 rounded-xl"
              maxLength={255}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Seu e-mail não será publicado
            </p>
            {errors.email && (
              <p className="mt-1 text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Comment */}
          <div>
            <label htmlFor="review-comment" className="text-sm font-medium text-foreground">
              Comentário
            </label>
            <Textarea
              id="review-comment"
              placeholder="Conte sua experiência com o produto..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="mt-2 min-h-[120px] rounded-xl resize-none"
              maxLength={1000}
            />
            {errors.comment && (
              <p className="mt-1 text-xs text-destructive">{errors.comment}</p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-14 rounded-2xl bg-brand text-brand-foreground hover:bg-brand/90 text-base font-bold"
          >
            <Send className="h-5 w-5 mr-2" />
            {isSubmitting ? "Enviando..." : "Enviar Avaliação"}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Sua avaliação passará por uma análise antes de ser publicada.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
