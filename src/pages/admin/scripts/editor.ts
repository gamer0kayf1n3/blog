const contentDisplay = document.getElementById("content-display");
import { EditorView, basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { markdown } from "@codemirror/lang-markdown";
import { oneDark } from "@codemirror/theme-one-dark";
import { marked } from "marked";

function debounce<T extends any[]>(
    callback: (...args: T) => void,
    delay: number,
) {
    let timer: ReturnType<typeof setTimeout>;
    return (...args: T) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            callback(...args);
        }, delay);
    };
}

const debouncedUpdateHeaders = debounce(() => {
    updateHeaders();
}, 100);

const debouncedUpdate = debounce(
    (content: string, contentDisplay: HTMLElement | null) => {
        const html = marked.parse(content);
        if (contentDisplay) {
            contentDisplay.innerHTML = html;
        }
    },
    100,
);

const editorContainer = document.getElementById("editor-container");
const initialContent =
    document.getElementById("content")?.textContent || "";

const state = EditorState.create({
    doc: initialContent,
    extensions: [
        basicSetup,
        markdown(),
        oneDark,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
            if (update.docChanged) {
                const content = update.state.doc.toString();
                debouncedUpdate(content, contentDisplay);
            }
        }),
    ],
});

const view = new EditorView({
    state,
    parent: editorContainer ?? undefined,
});

function updateHeaders() {
    const title = document.getElementById("title");
    const subtitle = document.getElementById("subtitle");
    const description = document.getElementById("description");
    const image = document.getElementById("image");

    const titleInput = document.getElementById("title-input");
    const authorInput = document.getElementById("author-input");
    const dateInput = document.getElementById("date-input");
    const descriptionInput = document.getElementById("description-input");
    const imageInput = document.getElementById("image-input");

    if (title && titleInput) {
        title.textContent = titleInput.textContent || "";
    }

    if (authorInput && dateInput && subtitle) {
        subtitle.textContent = `By ${authorInput.textContent || ""} · ${new Date(dateInput.textContent || "").toLocaleDateString() || ""}`;
    }

    if (description && descriptionInput) {
        description.textContent = descriptionInput.textContent || "";
    }

    if (image && imageInput) {
        const imageUrl = imageInput.value || "";
        if (imageUrl) {
            image.setAttribute("src", imageUrl);
            image.style.display = "block";
        } else {
            image.style.display = "none";
        }
    }
}

document.querySelectorAll("#title-input, #author-input, #date-input, #description-input, #image-input").forEach((element) => {
    element.addEventListener("input", debouncedUpdateHeaders);
});