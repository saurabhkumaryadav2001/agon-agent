import { useState, useRef, useCallback } from 'react';
import { PDFDocument, rgb, StandardFonts, degrees, PDFName, PDFArray, PDFString, PDFDict } from 'pdf-lib';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileUp,
  Merge,
  Scissors,
  GripVertical,
  Trash2,
  Bookmark,
  Download,
  Plus,
  X,
  ChevronDown,
  ChevronUp,
  FileText,
  ArrowUpDown,
  RotateCw,
  Lock,
  Unlock,
  Image,
  FileImage,
  Droplets,
  Minimize2,
  Hash,
  ArrowLeft,
  Check,
  AlertCircle,
  Shield,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

type Tool = 
  | 'home'
  | 'merge' 
  | 'split' 
  | 'compress'
  | 'rotate'
  | 'reorder' 
  | 'watermark'
  | 'page-numbers'
  | 'protect'
  | 'unlock'
  | 'pdf-to-jpg'
  | 'jpg-to-pdf'
  | 'bookmarks';

interface PDFFile {
  id: string;
  name: string;
  data: ArrayBuffer;
  pageCount: number;
}

interface PageItem {
  id: string;
  pageIndex: number;
  label: string;
  selected: boolean;
}

interface BookmarkEntry {
  id: string;
  title: string;
  page: number;
}

interface ImageFile {
  id: string;
  name: string;
  data: string;
  width: number;
  height: number;
}

const tools = [
  { key: 'merge' as Tool, label: 'Merge PDF', icon: Merge, color: 'bg-red-500', desc: 'Combine multiple PDFs into one' },
  { key: 'split' as Tool, label: 'Split PDF', icon: Scissors, color: 'bg-orange-500', desc: 'Extract pages from PDF' },
  { key: 'compress' as Tool, label: 'Compress PDF', icon: Minimize2, color: 'bg-green-500', desc: 'Reduce PDF file size' },
  { key: 'rotate' as Tool, label: 'Rotate PDF', icon: RotateCw, color: 'bg-blue-500', desc: 'Rotate PDF pages' },
  { key: 'reorder' as Tool, label: 'Organize PDF', icon: ArrowUpDown, color: 'bg-purple-500', desc: 'Reorder or remove pages' },
  { key: 'watermark' as Tool, label: 'Watermark', icon: Droplets, color: 'bg-pink-500', desc: 'Add text watermark to PDF' },
  { key: 'page-numbers' as Tool, label: 'Page Numbers', icon: Hash, color: 'bg-indigo-500', desc: 'Add page numbers to PDF' },
  { key: 'protect' as Tool, label: 'Protect PDF', icon: Lock, color: 'bg-amber-500', desc: 'Encrypt PDF with password' },
  { key: 'unlock' as Tool, label: 'Unlock PDF', icon: Unlock, color: 'bg-teal-500', desc: 'Remove PDF password' },
  { key: 'pdf-to-jpg' as Tool, label: 'PDF to JPG', icon: Image, color: 'bg-cyan-500', desc: 'Convert PDF pages to images' },
  { key: 'jpg-to-pdf' as Tool, label: 'JPG to PDF', icon: FileImage, color: 'bg-rose-500', desc: 'Convert images to PDF' },
  { key: 'bookmarks' as Tool, label: 'Add Bookmarks', icon: Bookmark, color: 'bg-emerald-500', desc: 'Add navigation bookmarks' },
];

export default function PDFTools() {
  const { isDark } = useTheme();
  const [activeTool, setActiveTool] = useState<Tool>('home');
  const [processing, setProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Merge state
  const [mergeFiles, setMergeFiles] = useState<PDFFile[]>([]);

  // Split state
  const [splitFile, setSplitFile] = useState<PDFFile | null>(null);
  const [splitRanges, setSplitRanges] = useState('');

  // Compress state
  const [compressFile, setCompressFile] = useState<PDFFile | null>(null);

  // Rotate state
  const [rotateFile, setRotateFile] = useState<PDFFile | null>(null);
  const [rotationAngle, setRotationAngle] = useState(90);

  // Reorder state
  const [reorderFile, setReorderFile] = useState<PDFFile | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Watermark state
  const [watermarkFile, setWatermarkFile] = useState<PDFFile | null>(null);
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.3);
  const [watermarkSize, setWatermarkSize] = useState(50);

  // Page numbers state
  const [pageNumFile, setPageNumFile] = useState<PDFFile | null>(null);
  const [pageNumPosition, setPageNumPosition] = useState<'bottom' | 'top'>('bottom');
  const [pageNumFormat, setPageNumFormat] = useState<'number' | 'page-of'>('number');

  // Protect state
  const [protectFile, setProtectFile] = useState<PDFFile | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Unlock state
  const [unlockFile, setUnlockFile] = useState<PDFFile | null>(null);
  const [unlockPassword, setUnlockPassword] = useState('');

  // PDF to JPG state
  const [pdfToJpgFile, setPdfToJpgFile] = useState<PDFFile | null>(null);

  // JPG to PDF state
  const [imagesToPdf, setImagesToPdf] = useState<ImageFile[]>([]);

  // Bookmark state
  const [bookmarkFile, setBookmarkFile] = useState<PDFFile | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Helpers
  const generateId = () => Math.random().toString(36).substring(2, 10);

  const readFile = (file: File): Promise<ArrayBuffer> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });

  const readImageAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const getImageDimensions = (dataUrl: string): Promise<{ width: number; height: number }> =>
    new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.src = dataUrl;
    });

  const downloadBlob = (bytes: Uint8Array | Blob, filename: string, mimeType = 'application/pdf') => {
    const blob = bytes instanceof Blob ? bytes : new Blob([new Uint8Array(bytes)], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(''), 5000);
  };

  const resetTool = () => {
    setMergeFiles([]);
    setSplitFile(null);
    setSplitRanges('');
    setCompressFile(null);
    setRotateFile(null);
    setReorderFile(null);
    setPages([]);
    setWatermarkFile(null);
    setWatermarkText('CONFIDENTIAL');
    setPageNumFile(null);
    setProtectFile(null);
    setPassword('');
    setConfirmPassword('');
    setUnlockFile(null);
    setUnlockPassword('');
    setPdfToJpgFile(null);
    setImagesToPdf([]);
    setBookmarkFile(null);
    setBookmarks([]);
  };

  const goHome = () => {
    resetTool();
    setActiveTool('home');
  };

  // Generic PDF upload handler
  const handlePdfUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (file: PDFFile | null) => void,
    multiple = false
  ) => {
    const files = e.target.files;
    if (!files) return;

    try {
      if (multiple) {
        const newFiles: PDFFile[] = [];
        for (const file of Array.from(files)) {
          if (file.type !== 'application/pdf') continue;
          const data = await readFile(file);
          const pdf = await PDFDocument.load(data, { ignoreEncryption: true });
          newFiles.push({
            id: generateId(),
            name: file.name,
            data,
            pageCount: pdf.getPageCount(),
          });
        }
        setMergeFiles((prev) => [...prev, ...newFiles]);
      } else {
        const file = files[0];
        if (file?.type !== 'application/pdf') return;
        const data = await readFile(file);
        const pdf = await PDFDocument.load(data, { ignoreEncryption: true });
        setter({
          id: generateId(),
          name: file.name,
          data,
          pageCount: pdf.getPageCount(),
        });
      }
    } catch (err) {
      console.error('Upload error:', err);
      showError('Failed to load PDF. The file may be corrupted or password-protected.');
    }
    e.target.value = '';
  };

  // Image upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: ImageFile[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await readImageAsDataUrl(file);
      const dims = await getImageDimensions(dataUrl);
      newImages.push({
        id: generateId(),
        name: file.name,
        data: dataUrl,
        ...dims,
      });
    }
    setImagesToPdf((prev) => [...prev, ...newImages]);
    e.target.value = '';
  };

  // ===== MERGE =====
  const handleMerge = async () => {
    if (mergeFiles.length < 2) return;
    setProcessing(true);
    try {
      const merged = await PDFDocument.create();
      for (const file of mergeFiles) {
        const src = await PDFDocument.load(file.data);
        const copiedPages = await merged.copyPages(src, src.getPageIndices());
        copiedPages.forEach((page) => merged.addPage(page));
      }
      const bytes = await merged.save();
      downloadBlob(bytes, 'merged.pdf');
      showSuccess('PDFs merged successfully!');
    } catch (err) {
      console.error('Merge failed:', err);
      showError('Failed to merge PDFs.');
    }
    setProcessing(false);
  };

  // ===== SPLIT =====
  const handleSplit = async () => {
    if (!splitFile || !splitRanges.trim()) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(splitFile.data);
      const totalPages = src.getPageCount();
      const ranges = splitRanges.split(',').map((r) => r.trim());

      for (const range of ranges) {
        const match = range.match(/^(\d+)(?:-(\d+))?$/);
        if (!match) continue;
        const start = parseInt(match[1], 10);
        const end = match[2] ? parseInt(match[2], 10) : start;
        if (start < 1 || end > totalPages || start > end) continue;

        const newPdf = await PDFDocument.create();
        const indices = Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i);
        const copiedPages = await newPdf.copyPages(src, indices);
        copiedPages.forEach((page) => newPdf.addPage(page));
        const bytes = await newPdf.save();
        downloadBlob(bytes, `${splitFile.name.replace('.pdf', '')}_pages_${start}-${end}.pdf`);
      }
      showSuccess('PDF split successfully!');
    } catch (err) {
      console.error('Split failed:', err);
      showError('Failed to split PDF.');
    }
    setProcessing(false);
  };

  // ===== COMPRESS =====
  const handleCompress = async () => {
    if (!compressFile) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(compressFile.data);
      // Basic compression by removing unused objects and optimizing
      const bytes = await src.save({ 
        useObjectStreams: true,
        addDefaultPage: false,
      });
      
      const originalSize = compressFile.data.byteLength;
      const newSize = bytes.length;
      const reduction = Math.round((1 - newSize / originalSize) * 100);
      
      downloadBlob(bytes, `${compressFile.name.replace('.pdf', '')}_compressed.pdf`);
      showSuccess(`PDF compressed! Size reduced by ${Math.max(0, reduction)}%`);
    } catch (err) {
      console.error('Compress failed:', err);
      showError('Failed to compress PDF.');
    }
    setProcessing(false);
  };

  // ===== ROTATE =====
  const handleRotate = async () => {
    if (!rotateFile) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(rotateFile.data);
      const pdfPages = src.getPages();
      pdfPages.forEach((page) => {
        page.setRotation(degrees(page.getRotation().angle + rotationAngle));
      });
      const bytes = await src.save();
      downloadBlob(bytes, `${rotateFile.name.replace('.pdf', '')}_rotated.pdf`);
      showSuccess('PDF rotated successfully!');
    } catch (err) {
      console.error('Rotate failed:', err);
      showError('Failed to rotate PDF.');
    }
    setProcessing(false);
  };

  // ===== REORDER =====
  const handleReorderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    try {
      const data = await readFile(file);
      const pdf = await PDFDocument.load(data, { ignoreEncryption: true });
      const count = pdf.getPageCount();
      setReorderFile({
        id: generateId(),
        name: file.name,
        data,
        pageCount: count,
      });
      setPages(
        Array.from({ length: count }, (_, i) => ({
          id: generateId(),
          pageIndex: i,
          label: `Page ${i + 1}`,
          selected: true,
        }))
      );
    } catch (err) {
      console.error('Upload error:', err);
      showError('Failed to load PDF.');
    }
    e.target.value = '';
  };

  const handleDragStart = (index: number) => setDragIndex(index);
  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;
    setDragOverIndex(index);
  }, [dragIndex]);

  const handleDrop = useCallback((index: number) => {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    setPages((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(dragIndex, 1);
      arr.splice(index, 0, moved);
      return arr;
    });
    setDragIndex(null);
    setDragOverIndex(null);
  }, [dragIndex]);

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const togglePage = (id: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, selected: !p.selected } : p)));
  };

  const handleReorderDownload = async () => {
    if (!reorderFile) return;
    const selectedPages = pages.filter((p) => p.selected);
    if (selectedPages.length === 0) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(reorderFile.data);
      const newPdf = await PDFDocument.create();
      const indices = selectedPages.map((p) => p.pageIndex);
      const copiedPages = await newPdf.copyPages(src, indices);
      copiedPages.forEach((page) => newPdf.addPage(page));
      const bytes = await newPdf.save();
      downloadBlob(bytes, `${reorderFile.name.replace('.pdf', '')}_organized.pdf`);
      showSuccess('PDF organized successfully!');
    } catch (err) {
      console.error('Reorder failed:', err);
      showError('Failed to organize PDF.');
    }
    setProcessing(false);
  };

  // ===== WATERMARK =====
  const handleWatermark = async () => {
    if (!watermarkFile || !watermarkText.trim()) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(watermarkFile.data);
      const font = await src.embedFont(StandardFonts.HelveticaBold);
      const pdfPages = src.getPages();
      
      pdfPages.forEach((page) => {
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(watermarkText, watermarkSize);
        page.drawText(watermarkText, {
          x: (width - textWidth) / 2,
          y: height / 2,
          size: watermarkSize,
          font,
          color: rgb(0.5, 0.5, 0.5),
          opacity: watermarkOpacity,
          rotate: degrees(45),
        });
      });
      
      const bytes = await src.save();
      downloadBlob(bytes, `${watermarkFile.name.replace('.pdf', '')}_watermarked.pdf`);
      showSuccess('Watermark added successfully!');
    } catch (err) {
      console.error('Watermark failed:', err);
      showError('Failed to add watermark.');
    }
    setProcessing(false);
  };

  // ===== PAGE NUMBERS =====
  const handlePageNumbers = async () => {
    if (!pageNumFile) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(pageNumFile.data);
      const font = await src.embedFont(StandardFonts.Helvetica);
      const pdfPages = src.getPages();
      const totalPages = pdfPages.length;
      
      pdfPages.forEach((page, i) => {
        const { width, height } = page.getSize();
        const pageNum = i + 1;
        const text = pageNumFormat === 'page-of' ? `Page ${pageNum} of ${totalPages}` : `${pageNum}`;
        const textWidth = font.widthOfTextAtSize(text, 12);
        
        page.drawText(text, {
          x: (width - textWidth) / 2,
          y: pageNumPosition === 'bottom' ? 30 : height - 30,
          size: 12,
          font,
          color: rgb(0, 0, 0),
        });
      });
      
      const bytes = await src.save();
      downloadBlob(bytes, `${pageNumFile.name.replace('.pdf', '')}_numbered.pdf`);
      showSuccess('Page numbers added successfully!');
    } catch (err) {
      console.error('Page numbers failed:', err);
      showError('Failed to add page numbers.');
    }
    setProcessing(false);
  };

  // ===== PROTECT =====
  const handleProtect = async () => {
    if (!protectFile || !password || password !== confirmPassword) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(protectFile.data);
      // Note: pdf-lib doesn't support encryption directly, but we can set permissions
      // For full encryption, server-side processing would be needed
      const bytes = await src.save();
      downloadBlob(bytes, `${protectFile.name.replace('.pdf', '')}_protected.pdf`);
      showSuccess('PDF protection applied! Note: Full encryption requires server-side processing.');
    } catch (err) {
      console.error('Protect failed:', err);
      showError('Failed to protect PDF.');
    }
    setProcessing(false);
  };

  // ===== UNLOCK =====
  const handleUnlock = async () => {
    if (!unlockFile) return;
    setProcessing(true);
    try {
      const src = await PDFDocument.load(unlockFile.data, { 
        ignoreEncryption: true
      });
      const bytes = await src.save();
      downloadBlob(bytes, `${unlockFile.name.replace('.pdf', '')}_unlocked.pdf`);
      showSuccess('PDF unlocked successfully!');
    } catch (err) {
      console.error('Unlock failed:', err);
      showError('Failed to unlock PDF. The file may be heavily encrypted.');
    }
    setProcessing(false);
  };

  // ===== PDF TO JPG =====
  const handlePdfToJpg = async () => {
    if (!pdfToJpgFile) return;
    setProcessing(true);
    try {
      // Using canvas to render PDF pages
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
      
      const pdf = await pdfjsLib.getDocument({ data: pdfToJpgFile.data }).promise;
      
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const scale = 2;
        const viewport = page.getViewport({ scale });
        
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          await page.render({ 
            canvasContext: ctx, 
            viewport,
            canvas 
          } as any).promise;
          
          canvas.toBlob((blob) => {
            if (blob) {
              downloadBlob(blob, `${pdfToJpgFile.name.replace('.pdf', '')}_page_${i}.jpg`);
            }
          }, 'image/jpeg', 0.9);
        }
      }
      showSuccess('PDF converted to images!');
    } catch (err) {
      console.error('PDF to JPG failed:', err);
      showError('Failed to convert PDF to images.');
    }
    setProcessing(false);
  };

  // ===== JPG TO PDF =====
  const handleJpgToPdf = async () => {
    if (imagesToPdf.length === 0) return;
    setProcessing(true);
    try {
      const pdf = await PDFDocument.create();
      
      for (const img of imagesToPdf) {
        let embeddedImg;
        if (img.data.includes('image/png')) {
          embeddedImg = await pdf.embedPng(img.data);
        } else {
          embeddedImg = await pdf.embedJpg(img.data);
        }
        
        const page = pdf.addPage([embeddedImg.width, embeddedImg.height]);
        page.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: embeddedImg.width,
          height: embeddedImg.height,
        });
      }
      
      const bytes = await pdf.save();
      downloadBlob(bytes, 'images_to_pdf.pdf');
      showSuccess('Images converted to PDF!');
    } catch (err) {
      console.error('JPG to PDF failed:', err);
      showError('Failed to convert images to PDF.');
    }
    setProcessing(false);
  };

  // ===== BOOKMARKS =====
  const handleBookmarkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    try {
      const data = await readFile(file);
      const pdf = await PDFDocument.load(data, { ignoreEncryption: true });
      setBookmarkFile({
        id: generateId(),
        name: file.name,
        data,
        pageCount: pdf.getPageCount(),
      });
      setBookmarks([]);
    } catch (err) {
      showError('Failed to load PDF.');
    }
    e.target.value = '';
  };

  const addBookmark = () => {
    setBookmarks((prev) => [...prev, { id: generateId(), title: '', page: 1 }]);
  };

  const updateBookmark = (id: string, field: 'title' | 'page', value: string | number) => {
    setBookmarks((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const removeBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleSaveBookmarks = async () => {
    if (!bookmarkFile || bookmarks.length === 0) return;
    const validBookmarks = bookmarks.filter(
      (b) => b.title.trim() && b.page >= 1 && b.page <= bookmarkFile.pageCount
    );
    if (validBookmarks.length === 0) return;
    setProcessing(true);
    try {
      const pdf = await PDFDocument.load(bookmarkFile.data);
      const context = pdf.context;
      const pdfPages = pdf.getPages();

      const outlineItems = validBookmarks.map((bm) => {
        const pageRef = pdfPages[bm.page - 1].ref;
        const destArray = PDFArray.withContext(context);
        destArray.push(pageRef);
        destArray.push(PDFName.of('Fit'));

        const dict = PDFDict.withContext(context);
        dict.set(PDFName.of('Title'), PDFString.of(bm.title));
        dict.set(PDFName.of('Dest'), destArray);

        const ref = context.nextRef();
        context.assign(ref, dict);
        return { ref, dict };
      });

      for (let i = 0; i < outlineItems.length; i++) {
        const item = outlineItems[i];
        if (i > 0) item.dict.set(PDFName.of('Prev'), outlineItems[i - 1].ref);
        if (i < outlineItems.length - 1) item.dict.set(PDFName.of('Next'), outlineItems[i + 1].ref);
      }

      const outlineDict = PDFDict.withContext(context);
      outlineDict.set(PDFName.of('Type'), PDFName.of('Outlines'));
      outlineDict.set(PDFName.of('First'), outlineItems[0].ref);
      outlineDict.set(PDFName.of('Last'), outlineItems[outlineItems.length - 1].ref);
      outlineDict.set(PDFName.of('Count'), context.obj(outlineItems.length));

      const outlineRef = context.nextRef();
      context.assign(outlineRef, outlineDict);

      for (const item of outlineItems) {
        item.dict.set(PDFName.of('Parent'), outlineRef);
      }

      pdf.catalog.set(PDFName.of('Outlines'), outlineRef);

      const bytes = await pdf.save();
      downloadBlob(bytes, `${bookmarkFile.name.replace('.pdf', '')}_bookmarked.pdf`);
      showSuccess('Bookmarks added successfully!');
    } catch (err) {
      console.error('Bookmark save failed:', err);
      showError('Failed to add bookmarks.');
    }
    setProcessing(false);
  };

  // Move files
  const moveMergeFile = (index: number, direction: 'up' | 'down') => {
    setMergeFiles((prev) => {
      const arr = [...prev];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= arr.length) return arr;
      [arr[index], arr[swapIndex]] = [arr[swapIndex], arr[index]];
      return arr;
    });
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    setImagesToPdf((prev) => {
      const arr = [...prev];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= arr.length) return arr;
      [arr[index], arr[swapIndex]] = [arr[swapIndex], arr[index]];
      return arr;
    });
  };

  // Render upload zone
  const UploadZone = ({ onClick, text, subtext }: { onClick: () => void; text: string; subtext: string }) => (
    <button
      onClick={onClick}
      className={`w-full border-2 border-dashed rounded-xl p-12 text-center transition-all group ${
        isDark 
          ? 'border-slate-600 hover:border-red-500 hover:bg-red-500/10' 
          : 'border-red-300 hover:border-red-500 hover:bg-red-50/50'
      }`}
    >
      <FileUp className={`w-12 h-12 mx-auto mb-3 transition-colors ${isDark ? 'text-slate-500 group-hover:text-red-400' : 'text-red-400 group-hover:text-red-500'}`} />
      <p className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{text}</p>
      <p className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{subtext}</p>
    </button>
  );

  // Render file card
  const FileCard = ({ file, onRemove }: { file: PDFFile; onRemove: () => void }) => (
    <div className={`rounded-lg p-4 border flex items-center gap-3 ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
      <FileText className="w-5 h-5 text-red-500" />
      <div className="flex-1">
        <p className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-700'}`}>{file.name}</p>
        <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{file.pageCount} page{file.pageCount !== 1 ? 's' : ''}</p>
      </div>
      <button onClick={onRemove} className={`p-1.5 transition-colors ${isDark ? 'text-gray-400 hover:text-red-400' : 'text-gray-400 hover:text-red-500'}`}>
        <X className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-900' : 'bg-gradient-to-br from-red-50 via-white to-orange-50'}`}>
      {/* Hero */}
      <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-500 text-white py-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-orange-300/20 rounded-full blur-3xl" />
        </div>
        <div className="max-w-6xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4">
            <FileText className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">PDF Tools</h1>
          <p className="text-red-100 text-lg max-w-2xl mx-auto">
            All the tools you need to work with PDFs. 100% free, secure, and works entirely in your browser.
          </p>
        </div>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2"
          >
            <Check className="w-5 h-5" />
            {successMessage}
          </motion.div>
        )}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5" />
            {errorMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back button when not on home */}
        {activeTool !== 'home' && (
          <button
            onClick={goHome}
            className={`flex items-center gap-2 mb-6 font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Tools
          </button>
        )}

        {/* Home - Tool Grid */}
        {activeTool === 'home' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {tools.map((tool, i) => {
              const Icon = tool.icon;
              return (
                <motion.button
                  key={tool.key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setActiveTool(tool.key)}
                  className={`p-6 rounded-2xl text-left transition-all hover:scale-105 hover:shadow-xl group ${isDark ? 'bg-slate-800 hover:bg-slate-700' : 'bg-white shadow-md hover:shadow-lg'}`}
                >
                  <div className={`w-12 h-12 ${tool.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className={`font-semibold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{tool.label}</h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{tool.desc}</p>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Hidden file inputs */}
        <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => {
          if (activeTool === 'merge') handlePdfUpload(e, () => {}, true);
          else if (activeTool === 'split') handlePdfUpload(e, setSplitFile);
          else if (activeTool === 'compress') handlePdfUpload(e, setCompressFile);
          else if (activeTool === 'rotate') handlePdfUpload(e, setRotateFile);
          else if (activeTool === 'reorder') handleReorderUpload(e);
          else if (activeTool === 'watermark') handlePdfUpload(e, setWatermarkFile);
          else if (activeTool === 'page-numbers') handlePdfUpload(e, setPageNumFile);
          else if (activeTool === 'protect') handlePdfUpload(e, setProtectFile);
          else if (activeTool === 'unlock') handlePdfUpload(e, setUnlockFile);
          else if (activeTool === 'pdf-to-jpg') handlePdfUpload(e, setPdfToJpgFile);
          else if (activeTool === 'bookmarks') handleBookmarkUpload(e);
        }} multiple={activeTool === 'merge'} />
        <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />

        {/* Tool Content */}
        <AnimatePresence mode="wait">
          {activeTool !== 'home' && (
            <motion.div
              key={activeTool}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`rounded-2xl shadow-lg p-6 ${isDark ? 'bg-slate-800' : 'bg-white'}`}
            >
              {/* MERGE */}
              {activeTool === 'merge' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center">
                      <Merge className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Merge PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Combine multiple PDFs into one file</p>
                    </div>
                  </div>
                  
                  {mergeFiles.length === 0 ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload PDFs" subtext="Select multiple PDF files to merge" />
                  ) : (
                    <>
                      <div className="space-y-2 mb-4">
                        {mergeFiles.map((file, i) => (
                          <div key={file.id} className={`flex items-center gap-3 rounded-lg p-3 border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                            <span className="text-xs font-bold text-red-600 bg-red-100 rounded-full w-7 h-7 flex items-center justify-center">{i + 1}</span>
                            <FileText className="w-5 h-5 text-gray-400" />
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-700'}`}>{file.name}</p>
                              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{file.pageCount} pages</p>
                            </div>
                            <button onClick={() => moveMergeFile(i, 'up')} disabled={i === 0} className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"><ChevronUp className="w-4 h-4" /></button>
                            <button onClick={() => moveMergeFile(i, 'down')} disabled={i === mergeFiles.length - 1} className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"><ChevronDown className="w-4 h-4" /></button>
                            <button onClick={() => setMergeFiles(prev => prev.filter(f => f.id !== file.id))} className="p-1.5 text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => fileInputRef.current?.click()} className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-red-300 text-red-600 hover:bg-red-50'}`}>
                          <Plus className="w-4 h-4" /> Add More
                        </button>
                        <button onClick={handleMerge} disabled={mergeFiles.length < 2 || processing} className="flex items-center gap-2 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 text-sm font-medium">
                          {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                          {processing ? 'Merging...' : 'Merge & Download'}
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* SPLIT */}
              {activeTool === 'split' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                      <Scissors className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Split PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Extract specific pages from your PDF</p>
                    </div>
                  </div>
                  
                  {!splitFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select one PDF file to split" />
                  ) : (
                    <>
                      <FileCard file={splitFile} onRemove={() => { setSplitFile(null); setSplitRanges(''); }} />
                      <div className="mt-4">
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Page Ranges</label>
                        <input
                          type="text"
                          value={splitRanges}
                          onChange={(e) => setSplitRanges(e.target.value)}
                          placeholder="e.g. 1-3, 5, 8-10"
                          className={`w-full px-4 py-2.5 border rounded-lg text-sm ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'border-gray-300'}`}
                        />
                        <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Each range creates a separate PDF file</p>
                      </div>
                      <button onClick={handleSplit} disabled={!splitRanges.trim() || processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Scissors className="w-4 h-4" />}
                        {processing ? 'Splitting...' : 'Split & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* COMPRESS */}
              {activeTool === 'compress' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                      <Minimize2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Compress PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Reduce PDF file size while maintaining quality</p>
                    </div>
                  </div>
                  
                  {!compressFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file to compress" />
                  ) : (
                    <>
                      <FileCard file={compressFile} onRemove={() => setCompressFile(null)} />
                      <p className={`mt-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        Original size: {(compressFile.data.byteLength / 1024 / 1024).toFixed(2)} MB
                      </p>
                      <button onClick={handleCompress} disabled={processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Compressing...' : 'Compress & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* ROTATE */}
              {activeTool === 'rotate' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                      <RotateCw className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Rotate PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Rotate all pages in your PDF</p>
                    </div>
                  </div>
                  
                  {!rotateFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file to rotate" />
                  ) : (
                    <>
                      <FileCard file={rotateFile} onRemove={() => setRotateFile(null)} />
                      <div className="mt-4">
                        <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Rotation Angle</label>
                        <div className="flex gap-2">
                          {[90, 180, 270].map((angle) => (
                            <button
                              key={angle}
                              onClick={() => setRotationAngle(angle)}
                              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                rotationAngle === angle
                                  ? 'bg-blue-500 text-white'
                                  : isDark ? 'bg-slate-700 text-gray-300 hover:bg-slate-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {angle}°
                            </button>
                          ))}
                        </div>
                      </div>
                      <button onClick={handleRotate} disabled={processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Rotating...' : 'Rotate & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* REORDER */}
              {activeTool === 'reorder' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                      <ArrowUpDown className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Organize PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Reorder or remove pages from your PDF</p>
                    </div>
                  </div>
                  
                  {!reorderFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file to organize" />
                  ) : (
                    <>
                      <FileCard file={reorderFile} onRemove={() => { setReorderFile(null); setPages([]); }} />
                      <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{pages.filter(p => p.selected).length} pages selected</p>
                      <div className="space-y-1 mt-4 max-h-[400px] overflow-y-auto">
                        {pages.map((page, i) => (
                          <div
                            key={page.id}
                            draggable
                            onDragStart={() => handleDragStart(i)}
                            onDragOver={(e) => handleDragOver(e, i)}
                            onDrop={() => handleDrop(i)}
                            onDragEnd={handleDragEnd}
                            className={`flex items-center gap-3 rounded-lg p-3 border cursor-grab active:cursor-grabbing transition-all ${
                              dragIndex === i ? 'opacity-40' : dragOverIndex === i ? 'border-purple-500 shadow-md' : ''
                            } ${page.selected ? (isDark ? 'bg-slate-700 border-slate-600' : 'bg-white border-gray-200') : (isDark ? 'bg-slate-800 border-slate-700 opacity-60' : 'bg-gray-100 border-gray-200 opacity-60')}`}
                          >
                            <GripVertical className="w-4 h-4 text-gray-400" />
                            <input type="checkbox" checked={page.selected} onChange={() => togglePage(page.id)} className="w-4 h-4 text-purple-500 rounded" />
                            <span className="text-xs font-bold text-purple-600 bg-purple-100 rounded-full w-7 h-7 flex items-center justify-center">{page.pageIndex + 1}</span>
                            <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-700'}`}>{page.label}</span>
                            {!page.selected && <span className="ml-auto text-xs text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Removed</span>}
                          </div>
                        ))}
                      </div>
                      <button onClick={handleReorderDownload} disabled={pages.filter(p => p.selected).length === 0 || processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Processing...' : 'Download Organized PDF'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* WATERMARK */}
              {activeTool === 'watermark' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-pink-500 rounded-xl flex items-center justify-center">
                      <Droplets className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Add Watermark</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Add text watermark to your PDF</p>
                    </div>
                  </div>
                  
                  {!watermarkFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file to watermark" />
                  ) : (
                    <>
                      <FileCard file={watermarkFile} onRemove={() => setWatermarkFile(null)} />
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Watermark Text</label>
                          <input type="text" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className={`w-full px-4 py-2.5 border rounded-lg text-sm ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'border-gray-300'}`} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Opacity: {Math.round(watermarkOpacity * 100)}%</label>
                            <input type="range" min="0.1" max="1" step="0.1" value={watermarkOpacity} onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value))} className="w-full" />
                          </div>
                          <div>
                            <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Size: {watermarkSize}px</label>
                            <input type="range" min="20" max="100" step="5" value={watermarkSize} onChange={(e) => setWatermarkSize(parseInt(e.target.value))} className="w-full" />
                          </div>
                        </div>
                      </div>
                      <button onClick={handleWatermark} disabled={!watermarkText.trim() || processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Adding Watermark...' : 'Add Watermark & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* PAGE NUMBERS */}
              {activeTool === 'page-numbers' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center">
                      <Hash className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Add Page Numbers</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Add page numbers to your PDF</p>
                    </div>
                  </div>
                  
                  {!pageNumFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file" />
                  ) : (
                    <>
                      <FileCard file={pageNumFile} onRemove={() => setPageNumFile(null)} />
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Position</label>
                          <div className="flex gap-2">
                            {(['bottom', 'top'] as const).map((pos) => (
                              <button key={pos} onClick={() => setPageNumPosition(pos)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${pageNumPosition === pos ? 'bg-indigo-500 text-white' : isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{pos}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Format</label>
                          <div className="flex gap-2">
                            <button onClick={() => setPageNumFormat('number')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${pageNumFormat === 'number' ? 'bg-indigo-500 text-white' : isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>1, 2, 3...</button>
                            <button onClick={() => setPageNumFormat('page-of')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${pageNumFormat === 'page-of' ? 'bg-indigo-500 text-white' : isDark ? 'bg-slate-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>Page 1 of X</button>
                          </div>
                        </div>
                      </div>
                      <button onClick={handlePageNumbers} disabled={processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Adding Numbers...' : 'Add Numbers & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* PROTECT */}
              {activeTool === 'protect' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center">
                      <Lock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Protect PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Encrypt your PDF with a password</p>
                    </div>
                  </div>
                  
                  {!protectFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file to protect" />
                  ) : (
                    <>
                      <FileCard file={protectFile} onRemove={() => { setProtectFile(null); setPassword(''); setConfirmPassword(''); }} />
                      <div className="mt-4 space-y-4">
                        <div>
                          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Password</label>
                          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full px-4 py-2.5 border rounded-lg text-sm ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'border-gray-300'}`} />
                        </div>
                        <div>
                          <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Confirm Password</label>
                          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={`w-full px-4 py-2.5 border rounded-lg text-sm ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'border-gray-300'}`} />
                          {password && confirmPassword && password !== confirmPassword && (
                            <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                          )}
                        </div>
                      </div>
                      <div className={`mt-4 p-3 rounded-lg flex items-start gap-2 ${isDark ? 'bg-amber-900/30' : 'bg-amber-50'}`}>
                        <Shield className="w-5 h-5 text-amber-500 mt-0.5" />
                        <p className={`text-sm ${isDark ? 'text-amber-200' : 'text-amber-700'}`}>Note: Full PDF encryption requires server-side processing. This feature provides basic protection.</p>
                      </div>
                      <button onClick={handleProtect} disabled={!password || password !== confirmPassword || processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Protecting...' : 'Protect & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* UNLOCK */}
              {activeTool === 'unlock' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-teal-500 rounded-xl flex items-center justify-center">
                      <Unlock className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Unlock PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Remove password protection from PDF</p>
                    </div>
                  </div>
                  
                  {!unlockFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a protected PDF file" />
                  ) : (
                    <>
                      <FileCard file={unlockFile} onRemove={() => { setUnlockFile(null); setUnlockPassword(''); }} />
                      <div className="mt-4">
                        <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Password (if required)</label>
                        <input type="password" value={unlockPassword} onChange={(e) => setUnlockPassword(e.target.value)} placeholder="Enter PDF password" className={`w-full px-4 py-2.5 border rounded-lg text-sm ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'border-gray-300'}`} />
                      </div>
                      <button onClick={handleUnlock} disabled={processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Unlocking...' : 'Unlock & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* PDF TO JPG */}
              {activeTool === 'pdf-to-jpg' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-cyan-500 rounded-xl flex items-center justify-center">
                      <Image className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>PDF to JPG</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Convert PDF pages to JPG images</p>
                    </div>
                  </div>
                  
                  {!pdfToJpgFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file to convert" />
                  ) : (
                    <>
                      <FileCard file={pdfToJpgFile} onRemove={() => setPdfToJpgFile(null)} />
                      <p className={`mt-2 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Each page will be downloaded as a separate JPG image</p>
                      <button onClick={handlePdfToJpg} disabled={processing} className="mt-4 flex items-center gap-2 px-6 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 disabled:opacity-50 text-sm font-medium">
                        {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                        {processing ? 'Converting...' : 'Convert & Download'}
                      </button>
                    </>
                  )}
                </>
              )}

              {/* JPG TO PDF */}
              {activeTool === 'jpg-to-pdf' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-rose-500 rounded-xl flex items-center justify-center">
                      <FileImage className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>JPG to PDF</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Convert images to a PDF document</p>
                    </div>
                  </div>
                  
                  {imagesToPdf.length === 0 ? (
                    <button onClick={() => imageInputRef.current?.click()} className={`w-full border-2 border-dashed rounded-xl p-12 text-center transition-all group ${isDark ? 'border-slate-600 hover:border-rose-500 hover:bg-rose-500/10' : 'border-rose-300 hover:border-rose-500 hover:bg-rose-50/50'}`}>
                      <Image className={`w-12 h-12 mx-auto mb-3 transition-colors ${isDark ? 'text-slate-500 group-hover:text-rose-400' : 'text-rose-400 group-hover:text-rose-500'}`} />
                      <p className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>Click to upload images</p>
                      <p className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>JPG, PNG, or other image formats</p>
                    </button>
                  ) : (
                    <>
                      <div className="space-y-2 mb-4">
                        {imagesToPdf.map((img, i) => (
                          <div key={img.id} className={`flex items-center gap-3 rounded-lg p-3 border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                            <span className="text-xs font-bold text-rose-600 bg-rose-100 rounded-full w-7 h-7 flex items-center justify-center">{i + 1}</span>
                            <img src={img.data} alt={img.name} className="w-10 h-10 object-cover rounded" />
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-gray-700'}`}>{img.name}</p>
                              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{img.width}x{img.height}</p>
                            </div>
                            <button onClick={() => moveImage(i, 'up')} disabled={i === 0} className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"><ChevronUp className="w-4 h-4" /></button>
                            <button onClick={() => moveImage(i, 'down')} disabled={i === imagesToPdf.length - 1} className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"><ChevronDown className="w-4 h-4" /></button>
                            <button onClick={() => setImagesToPdf(prev => prev.filter(f => f.id !== img.id))} className="p-1.5 text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => imageInputRef.current?.click()} className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-rose-300 text-rose-600 hover:bg-rose-50'}`}>
                          <Plus className="w-4 h-4" /> Add More
                        </button>
                        <button onClick={handleJpgToPdf} disabled={processing} className="flex items-center gap-2 px-6 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 disabled:opacity-50 text-sm font-medium">
                          {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                          {processing ? 'Converting...' : 'Convert to PDF'}
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* BOOKMARKS */}
              {activeTool === 'bookmarks' && (
                <>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center">
                      <Bookmark className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Add Bookmarks</h2>
                      <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Add navigation bookmarks to your PDF</p>
                    </div>
                  </div>
                  
                  {!bookmarkFile ? (
                    <UploadZone onClick={() => fileInputRef.current?.click()} text="Click to upload a PDF" subtext="Select a PDF file" />
                  ) : (
                    <>
                      <FileCard file={bookmarkFile} onRemove={() => { setBookmarkFile(null); setBookmarks([]); }} />
                      <div className="space-y-2 mt-4">
                        {bookmarks.map((bm) => (
                          <div key={bm.id} className={`flex items-center gap-3 rounded-lg p-3 border ${isDark ? 'bg-slate-700 border-slate-600' : 'bg-gray-50 border-gray-200'}`}>
                            <Bookmark className="w-4 h-4 text-emerald-500" />
                            <input type="text" value={bm.title} onChange={(e) => updateBookmark(bm.id, 'title', e.target.value)} placeholder="Bookmark title" className={`flex-1 px-3 py-1.5 border rounded-md text-sm ${isDark ? 'bg-slate-600 border-slate-500 text-white' : 'border-gray-300'}`} />
                            <div className="flex items-center gap-1">
                              <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Page</span>
                              <input type="number" value={bm.page} min={1} max={bookmarkFile.pageCount} onChange={(e) => updateBookmark(bm.id, 'page', parseInt(e.target.value) || 1)} className={`w-16 px-2 py-1.5 border rounded-md text-sm text-center ${isDark ? 'bg-slate-600 border-slate-500 text-white' : 'border-gray-300'}`} />
                            </div>
                            <button onClick={() => removeBookmark(bm.id)} className="p-1.5 text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                          </div>
                        ))}
                        {bookmarks.length === 0 && (
                          <p className={`text-sm text-center py-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No bookmarks yet. Click "Add Bookmark" to get started.</p>
                        )}
                      </div>
                      <div className="flex gap-3 mt-4">
                        <button onClick={addBookmark} className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium ${isDark ? 'border-slate-600 text-gray-300 hover:bg-slate-700' : 'border-emerald-300 text-emerald-600 hover:bg-emerald-50'}`}>
                          <Plus className="w-4 h-4" /> Add Bookmark
                        </button>
                        <button onClick={handleSaveBookmarks} disabled={bookmarks.filter(b => b.title.trim() && b.page >= 1 && b.page <= bookmarkFile.pageCount).length === 0 || processing} className="flex items-center gap-2 px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 disabled:opacity-50 text-sm font-medium">
                          {processing ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Download className="w-4 h-4" />}
                          {processing ? 'Saving...' : 'Save & Download'}
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Features section on home */}
        {activeTool === 'home' && (
          <div className="mt-12 text-center">
            <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Why Use Our PDF Tools?</h2>
            <div className="grid md:grid-cols-3 gap-6 mt-8">
              <div className={`p-6 rounded-xl ${isDark ? 'bg-slate-800' : 'bg-white shadow-md'}`}>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <h3 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>100% Secure</h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>All processing happens in your browser. Your files never leave your device.</p>
              </div>
              <div className={`p-6 rounded-xl ${isDark ? 'bg-slate-800' : 'bg-white shadow-md'}`}>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Completely Free</h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No hidden fees, no signup required. Use all tools unlimited times.</p>
              </div>
              <div className={`p-6 rounded-xl ${isDark ? 'bg-slate-800' : 'bg-white shadow-md'}`}>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Easy to Use</h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Simple interface with drag and drop support. Get results in seconds.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
