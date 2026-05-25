import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Upload,
  X,
  GripVertical,
  ImagePlus,
  Loader2,
  Save,
  Sparkles,
  Eye,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useProduct, useCreateProduct, useUpdateProduct, useCategories } from "@/hooks/useProducts";
import { generateSKU, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  stock: z.coerce.number().min(0, "Stock cannot be negative"),
  status: z.enum(["active", "inactive"]),
  featured: z.boolean(),
  sku: z.string().min(1, "SKU is required"),
});

type ProductForm = z.infer<typeof productSchema>;

function SortableImage({
  image,
  onRemove,
}: {
  image: { url: string; id: string };
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="relative group h-24 w-24 rounded-lg overflow-hidden border-2 border-muted hover:border-violet-500/50 transition-colors"
    >
      <img src={image.url} alt="" className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors">
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={onRemove}
            className="h-5 w-5 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
        <div
          {...attributes}
          {...listeners}
          className="absolute bottom-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4 text-white" />
        </div>
      </div>
    </div>
  );
}

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const { data: existingProduct, isLoading: loadingProduct } = useProduct(id || "");
  const { data: categories } = useCategories();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const [images, setImages] = useState<{ url: string; id: string; file?: File; publicId?: string }[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      status: "active",
      featured: false,
      stock: 0,
      sku: generateSKU(),
    },
  });

  const watchedValues = watch();

  useEffect(() => {
    if (existingProduct && isEditing) {
      reset({
        name: existingProduct.name,
        description: existingProduct.description,
        price: existingProduct.price,
        category: existingProduct.category,
        stock: existingProduct.stock,
        status: existingProduct.status,
        featured: existingProduct.featured,
        sku: existingProduct.sku,
      });
      setImages(
        existingProduct.images.map((img, i) => ({
          url: img.url,
          id: `existing-${i}`,
          publicId: img.publicId,
        }))
      );
    }
  }, [existingProduct, isEditing, reset]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setImages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files) return;
      const remaining = 8 - images.length;
      const newFiles = Array.from(files).slice(0, remaining);

      const newImages = newFiles.map((file) => ({
        url: URL.createObjectURL(file),
        id: `new-${Date.now()}-${Math.random()}`,
        file,
      }));

      setImages((prev) => [...prev, ...newImages]);
    },
    [images.length]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      handleFileSelect(e.dataTransfer.files);
    },
    [handleFileSelect]
  );

  const removeImage = (id: string) => {
    setImages((prev) => {
      const img = prev.find((i) => i.id === id);
      if (img?.url.startsWith("blob:")) URL.revokeObjectURL(img.url);
      return prev.filter((i) => i.id !== id);
    });
  };

  const onSubmit = async (data: ProductForm) => {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    // Add new image files
    images.forEach((img) => {
      if (img.file) {
        formData.append("images", img.file);
      }
    });

    // Add existing images info for updates
    if (isEditing) {
      const existingImages = images.filter((img) => !img.file).map((img) => ({
        url: img.url,
        publicId: img.publicId || "",
      }));
      formData.append("existingImages", JSON.stringify(existingImages));
    }

    try {
      if (isEditing && id) {
        await updateMutation.mutateAsync({ id, data: formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
      navigate("/products");
    } catch (error) {
      // Error handled by mutation
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (isEditing && loadingProduct) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/products")} className="h-9 w-9">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditing ? "Edit Product" : "Add Product"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isEditing ? "Update your product details" : "Create a new product for your store"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Product Name</Label>
                  <Input
                    {...register("name")}
                    placeholder="e.g. Premium Wireless Headphones"
                    className="h-11"
                  />
                  {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    {...register("description")}
                    placeholder="Describe your product..."
                    className="min-h-[140px] resize-none"
                  />
                  {errors.description && <p className="text-xs text-red-400">{errors.description.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>SKU</Label>
                    <div className="flex gap-2">
                      <Input {...register("sku")} placeholder="SKU-XXXX" className="h-11" />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setValue("sku", generateSKU())}
                        className="shrink-0"
                      >
                        <Sparkles className="h-4 w-4" />
                      </Button>
                    </div>
                    {errors.sku && <p className="text-xs text-red-400">{errors.sku.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Category</Label>
                    {showNewCategory ? (
                      <div className="flex gap-2">
                        <Input
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          placeholder="New category"
                          className="h-11"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            if (newCategory) {
                              setValue("category", newCategory);
                              setShowNewCategory(false);
                            }
                          }}
                        >
                          Add
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Select
                          value={watchedValues.category}
                          onValueChange={(v) => setValue("category", v)}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowNewCategory(true)}
                          className="shrink-0"
                        >
                          New
                        </Button>
                      </div>
                    )}
                    {errors.category && <p className="text-xs text-red-400">{errors.category.message}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Product Images</CardTitle>
                  <span className="text-xs text-muted-foreground">{images.length}/8 images</span>
                </div>
              </CardHeader>
              <CardContent>
                {/* Image grid with DnD */}
                {images.length > 0 && (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                    <SortableContext items={images.map((i) => i.id)} strategy={horizontalListSortingStrategy}>
                      <div className="flex flex-wrap gap-3 mb-4">
                        {images.map((image) => (
                          <SortableImage
                            key={image.id}
                            image={image}
                            onRemove={() => removeImage(image.id)}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}

                {/* Drop zone */}
                {images.length < 8 && (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={handleDrop}
                    className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer hover:border-violet-500/50 hover:bg-violet-500/5 ${
                      dragActive ? "border-violet-500 bg-violet-500/10" : "border-muted"
                    }`}
                    onClick={() => document.getElementById("file-input")?.click()}
                  >
                    <input
                      id="file-input"
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileSelect(e.target.files)}
                    />
                    <div className="flex flex-col items-center">
                      <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-3">
                        <ImagePlus className="h-6 w-6 text-violet-500" />
                      </div>
                      <p className="text-sm font-medium mb-1">
                        Drop images here or click to browse
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG, WEBP up to 5MB each. Max 8 images.
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing & Stock */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pricing & Stock</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Price ($)</Label>
                  <Input
                    {...register("price")}
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="h-11 text-lg font-semibold"
                  />
                  {errors.price && <p className="text-xs text-red-400">{errors.price.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Stock Quantity</Label>
                  <Input
                    {...register("stock")}
                    type="number"
                    placeholder="0"
                    className="h-11"
                  />
                  {errors.stock && <p className="text-xs text-red-400">{errors.stock.message}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Active</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Product is visible to customers</p>
                  </div>
                  <Switch
                    checked={watchedValues.status === "active"}
                    onCheckedChange={(v) => setValue("status", v ? "active" : "inactive")}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Featured</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">Show in featured section</p>
                  </div>
                  <Switch
                    checked={watchedValues.featured}
                    onCheckedChange={(v) => setValue("featured", v)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preview toggle */}
            <Card>
              <CardContent className="p-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => setShowPreview(!showPreview)}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </Button>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => navigate("/products")}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-violet-500/25"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {isEditing ? "Update" : "Create"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>

      {/* Live Preview Panel */}
      {showPreview && (
        <Card className="animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base">Product Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="aspect-square rounded-xl bg-muted overflow-hidden">
                {images[0] ? (
                  <img src={images[0].url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <ImagePlus className="h-16 w-16 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold">{watchedValues.name || "Product Name"}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{watchedValues.category || "Category"}</p>
                </div>
                <p className="text-2xl font-bold">{formatCurrency(watchedValues.price || 0)}</p>
                <div className="flex gap-2">
                  <Badge variant={watchedValues.status === "active" ? "success" : "secondary"}>
                    {watchedValues.status}
                  </Badge>
                  {watchedValues.featured && (
                    <Badge variant="warning">
                      <Sparkles className="h-3 w-3 mr-1" /> Featured
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {watchedValues.description || "Product description will appear here..."}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
