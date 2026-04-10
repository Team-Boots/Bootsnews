'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ImagePlus, X, Wand2, GripVertical } from 'lucide-react'
import { toast } from 'sonner'

interface GalleryImage {
  url: string
  alt: string
  caption: string
}

interface ImageGalleryProps {
  images: GalleryImage[]
  onChange: (images: GalleryImage[]) => void
}

export function ImageGallery({ images, onChange }: ImageGalleryProps) {
  const [uploading, setUploading] = useState(false)
  const [generatingAlt, setGeneratingAlt] = useState<number | null>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files) return

    setUploading(true)
    
    for (const file of Array.from(files)) {
      const formData = new FormData()
      formData.append('file', file)

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!response.ok) throw new Error('Upload failed')

        const data = await response.json()
        onChange([...images, { url: data.url, alt: '', caption: '' }])
      } catch {
        toast.error(`Failed to upload ${file.name}`)
      }
    }

    setUploading(false)
    toast.success('Images uploaded!')
    
    // Reset input
    e.target.value = ''
  }

  function removeImage(index: number) {
    const newImages = [...images]
    newImages.splice(index, 1)
    onChange(newImages)
  }

  function updateImage(index: number, field: 'alt' | 'caption', value: string) {
    const newImages = [...images]
    newImages[index] = { ...newImages[index], [field]: value }
    onChange(newImages)
  }

  async function generateAltText(index: number) {
    const image = images[index]
    if (!image.url) return

    setGeneratingAlt(index)
    try {
      const response = await fetch('/api/ai/alt-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: image.url }),
      })

      if (!response.ok) throw new Error('Failed to generate alt text')

      const data = await response.json()
      updateImage(index, 'alt', data.altText)
      toast.success('Alt text generated!')
    } catch {
      toast.error('Failed to generate alt text')
    } finally {
      setGeneratingAlt(null)
    }
  }

  return (
    <div className="space-y-4">
      {/* Image List */}
      {images.length > 0 && (
        <div className="space-y-4">
          {images.map((image, index) => (
            <div 
              key={index}
              className="flex gap-4 p-4 border border-border rounded-lg bg-muted/20"
            >
              <div className="flex items-center text-muted-foreground cursor-move">
                <GripVertical className="h-5 w-5" />
              </div>
              
              {/* Image Preview */}
              <div className="w-32 h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                <img 
                  src={image.url} 
                  alt={image.alt || 'Gallery image'}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Image Details */}
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Alt text for accessibility"
                    value={image.alt}
                    onChange={(e) => updateImage(index, 'alt', e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => generateAltText(index)}
                    disabled={generatingAlt === index}
                  >
                    {generatingAlt === index ? (
                      <Spinner className="h-4 w-4" />
                    ) : (
                      <Wand2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <Input
                  placeholder="Caption (optional)"
                  value={image.caption}
                  onChange={(e) => updateImage(index, 'caption', e.target.value)}
                />
              </div>

              {/* Remove Button */}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive shrink-0"
                onClick={() => removeImage(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Upload Button */}
      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
        <ImagePlus className="h-8 w-8 text-muted-foreground mb-2" />
        <span className="text-sm text-muted-foreground">
          {uploading ? 'Uploading...' : 'Click to upload images'}
        </span>
        <span className="text-xs text-muted-foreground mt-1">
          Support multiple files
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleUpload}
          disabled={uploading}
        />
      </label>
    </div>
  )
}
