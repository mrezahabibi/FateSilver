import { Modal } from "../ui/Modal";
import { NewsArticle } from "../../types/news";

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";

  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return "";
  }
}

interface NewsModalProps {
  article: NewsArticle | null;
  onClose: () => void;
}

export function NewsModal({
  article,
  onClose,
}: NewsModalProps) {
  return (
    <Modal
      open={!!article}
      onClose={onClose}
      labelledBy="news-modal-title"
    >
      {article && (
        <div className="overflow-hidden rounded-2xl">

          {/* تصویر خبر */}
          <div className="relative aspect-[16/9] w-full bg-ink-800">

            {article.image ? (
              <img
                src={article.image}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="
              flex h-full w-full items-center
              justify-center text-5xl font-black
              text-silver-600
              ">
                FS
              </div>
            )}

          </div>


          {/* محتوای خبر */}
          <div
            className="
            max-h-[60vh]
            overflow-y-auto
            p-6
            sm:p-8
            "
          >

            <div
              className="
              mb-5
              flex
              flex-wrap
              items-center
              gap-3
              text-[11px]
              text-silver-500
              "
            >

              {article.category && (
                <span
                  className="
                  rounded-full
                  border
                  border-white/10
                  px-3
                  py-1
                  "
                >
                  {article.category}
                </span>
              )}

              <span>
                {formatDate(article.publishedAt)}
              </span>

            </div>


            <h3
              id="news-modal-title"
              className="
              mb-6
              text-2xl
              font-bold
              leading-10
              text-silver-50
              "
            >
              {article.title}
            </h3>


            <p
              className="
              whitespace-pre-line
              pb-10
              text-sm
              leading-9
              text-silver-300
              "
            >
              {article.content}
            </p>


          </div>

        </div>
      )}
    </Modal>
  );
}