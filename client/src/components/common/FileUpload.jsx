import { useRef } from "react";
import { Icon } from "../ui";

export default function FileUpload({ onChange, accept = ".pdf", maxSize = "25 MB" }) {
  const inputRef = useRef(null);
  return (
    <div
      className="upload-zone"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onChange?.(e.dataTransfer.files[0]);
      }}
    >
      <Icon name="upload" size={24} />
      <h3>Upload a PDF</h3>
      <p>
        Drag and drop a file here, or{" "}
        <button type="button" onClick={() => inputRef.current?.click()}>
          browse files
        </button>
      </p>
      <small>PDF up to {maxSize}</small>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => onChange?.(e.target.files[0])}
      />
    </div>
  );
}
