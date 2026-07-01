"use client";

import { useState } from "react";

import Image from "next/image";

import {
  ImagePlus,
  Loader2,
  CalendarDays,
  Percent,
  Type,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { CreateMarketingPostDTO } from "../types";

interface CreatePostProps {
  onSubmit: (data: CreateMarketingPostDTO) => Promise<void>;
  onCancel: () => void;
  initial?: {
    title?: string;
    discount?: number;
    startDate?: string;
    endDate?: string;
    cover?: string;
  };
}

export function CreatePost({
  onSubmit,
  onCancel,
  initial,
}: CreatePostProps) {
  const [title, setTitle] = useState(initial?.title ?? "");

  const [cover, setCover] = useState<File | null>(null);

  const [preview, setPreview] = useState<string | null>(
    initial?.cover ?? null,
  );

  const [imageLoading, setImageLoading] = useState(false);

  const [discount, setDiscount] = useState(initial?.discount ? String(initial.discount) : "");

  const [startDate, setStartDate] = useState(initial?.startDate?.slice(0, 10) ?? "");

  const [endDate, setEndDate] = useState(initial?.endDate?.slice(0, 10) ?? "");

  const [loading, setLoading] = useState(false);

  function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    setImageLoading(true);

    setCover(file);

    const imageUrl = URL.createObjectURL(file);

    setPreview(imageUrl);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setLoading(true);

      const payload: CreateMarketingPostDTO = {
        title: title || undefined,
        cover: cover || undefined,
        discount_percent: discount
          ? Number(discount)
          : undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
      };

      await onSubmit(payload);

      setTitle("");
      setCover(null);
      setPreview(null);
      setDiscount("");
      setStartDate("");
      setEndDate("");
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="space-y-1">

        <p className="text-sm text-gray-500">
          Configure uma nova campanha promocional para
          destacar produtos e aumentar vendas.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Título do Marketing</Label>

        <div className="relative">
          <Type className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex: Promoção Black Friday"
            disabled={loading}
            className="pl-10 h-11"
          />
        </div>
      </div>

      <div className="space-y-3">
        <Label>Imagem de Capa</Label>

        <label
          className={`
            relative flex flex-col items-center justify-center
            w-full h-60 rounded-2xl border-2 border-dashed
            transition-all cursor-pointer overflow-hidden
            ${
              preview
                ? "border-gray-200"
                : "border-gray-300 hover:border-[#FF8901] bg-gray-50"
            }
          `}
        >
          <input
            type="file"
            accept="image/*"
            disabled={loading}
            onChange={handleImageChange}
            className="hidden"
          />

          {!preview && (
            <div className="flex flex-col items-center text-center px-6">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 mb-4">
                <ImagePlus className="w-8 h-8 text-[#FF8901]" />
              </div>

              <p className="font-medium text-gray-900">
                Clique para carregar uma imagem
              </p>

              <p className="text-sm text-gray-500 mt-1">
                PNG, JPG ou WEBP
              </p>
            </div>
          )}

          {preview && (
            <>
              {imageLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm z-10">
                  <Loader2 className="w-8 h-8 animate-spin text-[#FF8901]" />
                </div>
              )}

              <Image
                src={preview}
                alt="Preview"
                fill
                className="object-cover"
                onLoadingComplete={() =>
                  setImageLoading(false)
                }
              />

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="text-sm text-white font-medium truncate">
                  {cover?.name}
                </p>
              </div>
            </>
          )}
        </label>
      </div>

      <div className="space-y-2">
        <Label>Desconto (%)</Label>

        <div className="relative">
          <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

          <Input
            type="number"
            min={0}
            max={100}
            value={discount}
            disabled={loading}
            onChange={(e) =>
              setDiscount(e.target.value)
            }
            placeholder="Ex: 25"
            className="pl-10 h-11"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Data Início</Label>

          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

            <Input
              type="date"
              value={startDate}
              disabled={loading}
              onChange={(e) =>
                setStartDate(e.target.value)
              }
              className="pl-10 h-11"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Data Fim</Label>

          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

            <Input
              type="date"
              value={endDate}
              disabled={loading}
              onChange={(e) =>
                setEndDate(e.target.value)
              }
              className="pl-10 h-11"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          disabled={loading}
          className="flex-1 h-11 bg-[#FF8901] hover:bg-[#e67b00]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
            </>
          ) : (
            "Criar Marketing"
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 h-11"
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}