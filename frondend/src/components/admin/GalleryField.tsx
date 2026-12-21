import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhotoFrame } from "@/components/PhotoFrame";
import { PhotoThumbnails } from "@/components/PhotoThumbnails";
import { resolveCatalogImage } from "@/lib/catalog-image";
import { toast } from "sonner";

type Props = {
  value: string[];
  onChange: (v: string[]) => void;
  catalog?: boolean;
  onUploading: (busy: boolean) => void;
};

export function GalleryField({
  value: items,
  onChange,
  catalog,
  onUploading,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const [selected, select] = useState(0);
  const index = Math.min(selected, items.length - 1);

  const append = (photos: string[]) => {
    onChange([...items, ...photos]);
    select(items.length);
  };

  const upload = async (files: File[]) => {
    setUploading(true);
    onUploading(true);
    const uploaded: string[] = [];
    try {
      const bucket = supabase.storage.from("catalog-images");
      for (const file of files) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await bucket.upload(path, file, {
          cacheControl: "3600",
          upsert: false,
        });
        if (error) throw error;
        uploaded.push(bucket.getPublicUrl(path).data.publicUrl);
      }
      toast.success(`Загружено фото — ${uploaded.length}`);
    } catch (e) {
      toast.error(
        `Загружено ${uploaded.length} из ${files.length}. ${e instanceof Error ? e.message : "Ошибка загрузки"}`,
      );
    } finally {
      if (uploaded.length) append(uploaded);
      setUploading(false);
      onUploading(false);
    }
  };

  const move = (to: number) => {
    const next = [...items];
    const [photo] = next.splice(index, 1);
    next.splice(to, 0, photo);
    onChange(next);
    select(to);
  };

  const addUrl = () => {
    const url = urlDraft.trim();
    if (!url || uploading) return;
    if (!/^(https?:\/\/|\/[^/])/i.test(url)) {
      toast.error("Укажите ссылку на фото или путь от корня сайта");
      return;
    }
    const existing = items.indexOf(url);
    if (existing >= 0) select(existing);
    else append([url]);
    setUrlDraft("");
  };

  return (
    <div className="min-w-0 space-y-3">
      {items.length > 0 && (
        <>
          <PhotoFrame
            className="relative flex h-52 items-center justify-center rounded-xl border bg-white"
            index={index}
            count={items.length}
            onSelect={select}
          >
            <img
              src={
                catalog ? resolveCatalogImage(items[index], 480) : items[index]
              }
              alt={`Фото ${index + 1}`}
              draggable={false}
              className="size-full object-contain p-2"
            />
            {catalog && index === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-foreground px-2.5 py-1 text-xs text-background">
                Обложка
              </span>
            )}
          </PhotoFrame>
          <PhotoThumbnails photos={items} index={index} onSelect={select} />
          <div className="flex flex-wrap items-center gap-1">
            {items.length > 1 && (
              <>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  title="Передвинуть влево"
                  aria-label="Передвинуть влево"
                  disabled={uploading || index === 0}
                  onClick={() => move(index - 1)}
                >
                  <ArrowLeft />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  title="Передвинуть вправо"
                  aria-label="Передвинуть вправо"
                  disabled={uploading || index === items.length - 1}
                  onClick={() => move(index + 1)}
                >
                  <ArrowRight />
                </Button>
                {catalog && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={uploading || index === 0}
                    onClick={() => move(0)}
                  >
                    На обложку
                  </Button>
                )}
              </>
            )}
            <Button
              type="button"
              className="ml-auto text-destructive"
              variant="ghost"
              size="icon"
              title="Убрать фото"
              aria-label="Убрать фото"
              disabled={uploading}
              onClick={() => {
                onChange(items.filter((_, i) => i !== index));
                select(Math.max(0, Math.min(index, items.length - 2)));
              }}
            >
              <Trash2 />
            </Button>
          </div>
        </>
      )}
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
        {uploading ? "Загрузка…" : "Загрузить фото"}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        disabled={uploading}
        onChange={(e) => {
          if (e.target.files?.length) void upload(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
      <div className="flex gap-2">
        <Input
          aria-label="Ссылка на фото"
          placeholder="https://…"
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addUrl();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading || !urlDraft.trim()}
          onClick={addUrl}
        >
          Добавить URL
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Можно выбрать несколько файлов сразу.{" "}
        {catalog && "Первое фото станет обложкой."}
      </p>
    </div>
  );
}
