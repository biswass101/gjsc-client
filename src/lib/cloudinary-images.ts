import { toast } from "sonner";
import { adminApi } from "@/lib/api/admin";

type CloudinaryImageRemovalStatus =
  "deleted" | "in_use" | "not_managed" | "not_found" | "not_owner" | "failed";

interface CloudinaryImageRemovalResult {
  url: string;
  status: CloudinaryImageRemovalStatus;
}

export async function cleanupRemovedCloudinaryImages(
  previousUrls: Array<string | null | undefined>,
  currentUrls: Array<string | null | undefined>,
): Promise<string[]> {
  const current = new Set(currentUrls.filter((url): url is string => Boolean(url)));
  const removed = [
    ...new Set(
      previousUrls.filter(
        (url): url is string => typeof url === "string" && url.length > 0 && !current.has(url),
      ),
    ),
  ];

  if (removed.length === 0) return [];

  try {
    const { results } = await adminApi.deleteImages(removed);
    const deleted = results.filter((result) => result.status === "deleted").length;
    const retained = results.filter((result) => result.status === "in_use").length;
    const failed = results.filter(
      (result) => result.status === "failed" || result.status === "not_owner",
    );

    if (deleted > 0) {
      toast.success(`${deleted} unused Cloudinary image${deleted === 1 ? "" : "s"} removed.`);
    }
    if (retained > 0) {
      toast.info(
        `${retained} image${retained === 1 ? " is" : "s are"} still used elsewhere and were kept.`,
      );
    }
    if (failed.length > 0) {
      toast.error(
        `The record was saved, but ${failed.length} Cloudinary image${failed.length === 1 ? "" : "s"} could not be removed.`,
      );
    }

    return failed.map((result) => result.url);
  } catch (error) {
    toast.error("The record was saved, but Cloudinary image cleanup failed.", {
      description: error instanceof Error ? error.message : "Please try again later.",
    });
    return removed;
  }
}
