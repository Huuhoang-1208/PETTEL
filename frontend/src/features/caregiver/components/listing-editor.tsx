"use client";

/* eslint-disable @next/next/no-img-element -- Caregiver media URLs are authenticated API routes. */
import { ApiError } from "@/components/ui/api-error";
import { PettelIcon } from "@/components/ui/pettel-icon";
import { ManagedListing } from "@/features/caregiver/types";
import { write } from "@/lib/api/request";
import { areas, services, sizes, species } from "@/lib/constants";
import { apiUrl } from "@/lib/format";
import { useState, type ChangeEvent, type FormEvent } from "react";

const MAX_SERVICE_IMAGES = 5;

export function ListingEditor({
  listing,
  onSave,
  onClose,
  styles,
}: {
  listing: ManagedListing | null;
  onSave: () => void;
  onClose: () => void;
  styles: Record<string, string>;
}) {
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const live = Boolean(listing && listing.status !== "DRAFT");
  const [imageEditorOpen, setImageEditorOpen] = useState(!listing);
  const [keptMediaIds, setKeptMediaIds] = useState(
    () => listing?.media.map((media) => media.media_object_id) ?? [],
  );
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagesChanged, setImagesChanged] = useState(false);
  const currentImages = listing?.media ?? [];

  function selectImages(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.currentTarget.files ?? []);
    const availableSlots = Math.max(0, MAX_SERVICE_IMAGES - keptMediaIds.length - newImages.length);
    setNewImages((current) => [...current, ...selected.slice(0, availableSlots)]);
    setImagesChanged(true);
    event.currentTarget.value = "";
  }

  function removeExistingImage(mediaId: string) {
    setKeptMediaIds((current) => current.filter((id) => id !== mediaId));
    setImagesChanged(true);
  }

  function removeNewImage(index: number) {
    setNewImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
    setImagesChanged(true);
  }

  async function uploadImages(files: File[]) {
    return Promise.all(
      files.map(async (file) => {
        const data = new FormData();
        data.append("file", file);
        const uploaded = await write<{ data: { id: string } }>(
          "post",
          "/api/v1/caregiver/media",
          data,
        );
        return uploaded.data.id;
      }),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const service = String(data.get("service_type"));
    const payload = {
      title: data.get("title"),
      description: data.get("description"),
      area_code: data.get("area_code"),
      service_type: service,
      price_vnd: Number(data.get("price_vnd")),
      price_unit: service === "DAYCARE" ? "HOUR" : "NIGHT",
      acceptance_rules_json: {
        schema_version: 1,
        species: data.getAll("species"),
        sizes: data.getAll("sizes"),
      },
    };

    setBusy(true);
    setError(undefined);
    try {
      const uploadedIds = imagesChanged ? await uploadImages(newImages) : [];
      const media = [...keptMediaIds, ...uploadedIds].map((media_object_id, index) => ({
        media_object_id,
        sort_order: index + 1,
      }));

      if (live && listing) {
        await write("post", `/api/v1/caregiver/listings/${listing.id}/change-requests`, {
          base_listing_version: listing.version,
          changes: { ...payload, ...(imagesChanged ? { media } : {}) },
        });
      } else {
        const saved = await write<{ data: { id: string } }>(
          listing ? "patch" : "post",
          listing ? `/api/v1/caregiver/listings/${listing.id}` : "/api/v1/caregiver/listings",
          payload,
        );
        const listingId = listing?.id ?? saved.data.id;
        if (imagesChanged) {
          await write("put", `/api/v1/caregiver/listings/${listingId}/media`, { media });
        }
      }
      onSave();
    } catch (failure) {
      setError(failure);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className={styles.editorHeader}>
        <div>
          <span className={styles.editorEyebrow}>
            <PettelIcon name="home" /> PETTEL SITTER
          </span>
          <h2>
            {live
              ? "Đề xuất chỉnh sửa dịch vụ"
              : listing
                ? "Chỉnh sửa bản nháp"
                : "Tạo dịch vụ mới"}
          </h2>
          <p>
            {live
              ? "Thay đổi, gồm ảnh dịch vụ, sẽ được gửi PETTEL xem xét trước khi áp dụng."
              : "Mô tả rõ dịch vụ và thêm tối đa 5 ảnh để khách hàng dễ chọn hơn."}
          </p>
        </div>
        <button
          className={styles.closeButton}
          type="button"
          onClick={onClose}
          aria-label="Đóng cửa sổ"
        >
          ×
        </button>
      </header>
      <ApiError error={error} />
      <form className={`${styles.editorForm} app-form`} onSubmit={submit}>
        <label>
          Tên dịch vụ
          <input name="title" defaultValue={listing?.title} required maxLength={120} />
        </label>
        <label>
          Mô tả
          <textarea
            name="description"
            defaultValue={listing?.description}
            required
            maxLength={2000}
          />
        </label>
        <section className={styles.editorMedia} aria-label="Ảnh dịch vụ">
          <div className={styles.editorMediaHeading}>
            <div>
              <strong>Ảnh dịch vụ</strong>
              <small>
                {keptMediaIds.length + newImages.length}/{MAX_SERVICE_IMAGES} ảnh
              </small>
            </div>
            {listing && !imageEditorOpen && (
              <button
                type="button"
                className={styles.imageEditButton}
                onClick={() => setImageEditorOpen(true)}
              >
                Chỉnh sửa ảnh
              </button>
            )}
          </div>
          {currentImages.length > 0 || newImages.length > 0 ? (
            <div className={styles.editorImageGrid}>
              {currentImages
                .filter((image) => keptMediaIds.includes(image.media_object_id))
                .map((image) => (
                  <div className={styles.editorImageItem} key={image.media_object_id}>
                    <img src={apiUrl(image.thumbnail_url || image.image_url)} alt="Ảnh dịch vụ" />
                    {imageEditorOpen && (
                      <button
                        type="button"
                        onClick={() => removeExistingImage(image.media_object_id)}
                        aria-label="Gỡ ảnh dịch vụ"
                      >
                        Gỡ
                      </button>
                    )}
                  </div>
                ))}
              {newImages.map((file, index) => (
                <div className={styles.editorNewImage} key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    aria-label="Gỡ ảnh mới"
                  >
                    Gỡ
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.editorMediaEmpty}>Chưa có ảnh tải lên cho dịch vụ này.</p>
          )}
          {imageEditorOpen && (
            <label className={styles.imageUploadField}>
              {listing ? "Thêm ảnh (tối đa 5 ảnh)" : "Đăng ảnh lên (tối đa 5 ảnh)"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={keptMediaIds.length + newImages.length >= MAX_SERVICE_IMAGES}
                onChange={selectImages}
              />
            </label>
          )}
          {live && <small>Ảnh mới hoặc ảnh bị gỡ chỉ áp dụng sau khi PETTEL duyệt đề xuất.</small>}
        </section>
        <label>
          Loại dịch vụ
          <select name="service_type" defaultValue={listing?.service_type ?? "DAYCARE"}>
            {Object.entries(services).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Khu vực nhận chăm
          <select name="area_code" defaultValue={listing?.area_code ?? "DN_CENTER"}>
            {Object.entries(areas).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Giá dịch vụ (VND / giờ hoặc đêm)
          <input
            type="number"
            name="price_vnd"
            required
            min="1"
            step="1"
            defaultValue={listing?.price_vnd}
          />
        </label>
        <fieldset className={styles.editorFieldset}>
          <legend>Loài nhận chăm</legend>
          {Object.entries(species).map(([key, label]) => (
            <label className={styles.editorCheck} key={key}>
              <input
                type="checkbox"
                name="species"
                value={key}
                defaultChecked={
                  listing ? listing.acceptance_rules_json.species.includes(key) : key === "CAT"
                }
              />
              {label}
            </label>
          ))}
        </fieldset>
        <fieldset className={styles.editorFieldset}>
          <legend>Kích thước nhận chăm</legend>
          {Object.entries(sizes).map(([key, label]) => (
            <label className={styles.editorCheck} key={key}>
              <input
                type="checkbox"
                name="sizes"
                value={key}
                defaultChecked={
                  listing ? listing.acceptance_rules_json.sizes.includes(key) : key === "SMALL"
                }
              />
              {label}
            </label>
          ))}
        </fieldset>

        <div className={styles.editorActions}>
          <button disabled={busy} className={styles.primaryButton}>
            {live ? "Gửi đề xuất duyệt" : "Lưu bản nháp"}
          </button>
          <button
            type="button"
            disabled={busy}
            className={styles.secondaryButton}
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
      </form>
    </>
  );
}
