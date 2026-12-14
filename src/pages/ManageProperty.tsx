import Input from "@/components/Manage/Input"
import Select from "@/components/Manage/Select";
import Submit from "@/components/Submit";
import { useNavigate, useParams } from "react-router-dom";
import { useForm, type SubmitHandler, type Resolver } from 'react-hook-form';
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { propertyStore } from "@/store/PropertyStore";
import saleTypeStore from "@/store/SaleTypeStore";
import { propertyTypeStore } from "@/store/PropertyTypeStore";
import useImprovementStore from "@/store/ImprovementStore";
import {z} from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { PropertyImage } from "@/type/types";
import ImagePreview from "@/components/Manage/ImagePreview";
import { getBlobUrl } from "@/lib/blob";

const ManageProperty = () => {
  const {id} = useParams();
  const {property, fetchPropertyById, createProperty, updateProperty} = propertyStore();
  const [currentImages, setCurrentImages] = useState<PropertyImage[]>([]);
  const [deletedImages, setDeletedImages] = useState<string[]>([]);
  
  const PropertySchema = z.object({
  id: z.number().optional(),
  description: z.string().min(10, "Description must be at least 10 characters long").max(500, "Description must be at most 500 characters long"),
  bathroomCount: z.number(),
  roomCount: z.number(),
  sizeInSquareMeters: z.float32().min(1, "Size must be a positive number"),
  uniqueCode: z.string().optional(),
  price: z.number().min(1, "Price must be a positive number"),
  propertyTypeId: z.string().min(1, "Property type is required"),
  saleTypeId: z.string().min(1, "Sale type is required"),
  deletedImages: z.array(z.string()).optional(),
  isAvailable: z.boolean().optional(),
  improvements: z.array(z.number()).default([]),
})

type PropertyData = z.infer<typeof PropertySchema>;

  const {
    register, handleSubmit, setValue, watch,
    formState: {errors},
  } = useForm<PropertyData>({
    resolver: zodResolver(PropertySchema) as Resolver<PropertyData>
  });
  
  const auth = useAuth();
  const navigate = useNavigate();
  const {saleTypes, fetchSaleTypes} = saleTypeStore();
  const {propertyTypes, fetchPropertyTypes} = propertyTypeStore();
  const {improvements, fetchImprovements} = useImprovementStore();
  const [amenities, setAmenities] = useState<number[]>([]);
  const [newImages, setNewImages] = useState<PropertyImage[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [backendError, setBackendError] = useState<string | null>();
  const handleDeleteCurrentImage = (imageId: string) => {
    const imageToDelete = currentImages.find(img => img.id === imageId);
    if (imageToDelete?.originalPath) {
      // Agregar la ruta original a deletedImages
      setDeletedImages(prev => [...prev, imageToDelete.originalPath!]);
    }
    // Remover de currentImages
    setCurrentImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleDeleteNewImage = (imageId: string) => {
    setNewImages(prev => {
      const image = prev.find(img => img.id === imageId);

      if (image && image.file) {
        // Revocar la URL del objeto para liberar memoria
        URL.revokeObjectURL(image.url);
      }
      return prev.filter(img => img.id !== imageId);
    });
  };

  const watchedAmenities = watch("improvements", amenities);

  const handleAmenityChange = (improvementId: number, isChecked: boolean) => {
    let newAmenities: number[];
    
    if (isChecked) {
      newAmenities = [...amenities, improvementId];
    } else {
      newAmenities = amenities.filter(id => id !== improvementId);
    }
    
    setAmenities(newAmenities);
    setValue("improvements", newAmenities);
  };

  const handleNewImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    setNewImages(i => i.concat(files.map((file, index) => ({
      id: (i.length + index + 1).toString(),
      url: URL.createObjectURL(file),
      name: file.name,
      file: file
    }))));
  };

  const onSubmit: SubmitHandler<PropertyData> = async (data) => {
    setIsSubmitting(true);
    setBackendError(null);

    const totalImages = currentImages.length + newImages.length;
    if (totalImages === 0) {
      setBackendError("Debe subir al menos una imagen");
      setIsSubmitting(false);
      return;
    }
    if (totalImages > 5) {
      setBackendError("Máximo 5 imágenes");
      setIsSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      
      // ✅ Datos básicos de la propiedad
      formData.append('description', data.description);
      formData.append('roomCount', data.roomCount.toString());
      formData.append('bathroomCount', data.bathroomCount.toString());
      formData.append('sizeInSquareMeters', data.sizeInSquareMeters.toString());
      formData.append('price', data.price.toString());
      formData.append('propertyTypeId', data.propertyTypeId);
      formData.append('saleTypeId', data.saleTypeId);
      formData.append('agentId', auth?.user?.id || '');
      formData.append('uniqueCode', data.uniqueCode || '');

      // ✅ Amenities desde el estado local (hasta que se integre completamente)
      if (amenities.length > 0) {
        amenities.forEach(amenityId => {
          formData.append('improvements', amenityId.toString());
        });
      }

      // ✅ Nuevas imágenes desde el estado local
      if (newImages.length > 0) {
        newImages.forEach((image, index) => {
          if (image.file instanceof File) {
            formData.append('images', image.file, image.file.name);
            console.log(`Image ${index}:`, image.file.name, image.file.type, image.file.size);
          }
        });
        console.log('New images appended:', newImages.length);
      }

      console.log('FormData entries:', Array.from(formData.entries()));

      if (id) {
        // ✅ Editar propiedad existente
        formData.append('id', id);
        formData.append('isAvailable', property?.isAvailable ? 'true' : 'false');
        
        // Imágenes eliminadas
        if (deletedImages.length > 0) {
          deletedImages.forEach(imagePath => {
            formData.append('deletedImages', imagePath);
          });
          console.log('Deleted images appended:', deletedImages);
        }
        
        console.log('Updating property...');
        await updateProperty(formData);
        console.log('Property updated successfully');
      } else {
        // ✅ Crear nueva propiedad
        formData.append('isAvailable', 'true');        
        console.log('Creating property...');
        await createProperty(formData);
        console.log('Property created successfully');
      }
      // Liberar memoria de las previews y resetear estado antes de salir
      newImages.forEach((image) => {
        if (image.file instanceof File) URL.revokeObjectURL(image.url);
      });
      setNewImages([]);
      setDeletedImages([]);

      navigate('/listings');
      
    } catch (error) {
      console.error('Error submitting property:', error);
      setBackendError(error instanceof Error ? error.message : 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const roles = auth?.roles;
    if (!roles || !roles.includes("Agent")) {
      navigate("/");
      return;
    }
    
    fetchPropertyTypes();
    fetchSaleTypes();
    fetchImprovements();
    
    if (id) {
      fetchPropertyById(parseInt(id));
    } else {
      propertyStore.setState({ property: null });
    }
  }, [id]);

  useEffect(() => {
      setValue("description", property ? property.description : '');
      setValue("roomCount", property ? property.roomCount : 0);
      setValue("bathroomCount", property ? property.bathroomCount : 0);
      setValue("sizeInSquareMeters", property ? property.sizeInSquareMeters : 0);
      setValue("price", property ? property.price : 0);
      setValue("propertyTypeId", property ? property.propertyType?.id.toString() || '' : '');
      setValue("saleTypeId", property ? property.saleType?.id.toString() || '' : '');
      setValue("improvements", property ? property.improvements?.map(improvement => improvement.id) || [] : []);
      setValue("isAvailable", property ? property.isAvailable : false);
      setValue("id", property ? property.id : undefined);
      setValue("uniqueCode", property ? property.uniqueCode || '' : '');

      // Inicializar amenities desde la propiedad
      if (property && id) {
      setAmenities(property.improvements?.map(improvement => improvement.id) || []);

      // Configurar imágenes actuales con la ruta cruda para deletedImages
      setCurrentImages(property.images?.map((img, index) => ({
        id: (index + 1).toString(),
        url: getBlobUrl(img) ?? img,
        name: img.split('/').pop() || `image-${index + 1}`,
        originalPath: img
      })) || []);
    }

  }, [property, id]);

  return (
    <div className="flex flex-col w-full max-w-[480px] gap-6">
      <h1 className="text-2xl font-bold pb-4">
        {id ? "Edit Property" : "List Property"}
      </h1>
      <form id="property-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        {backendError && (
          <span className="text-sm text-red-600">{backendError}</span>
        )}
        <Select
          id="property-type"
          placeholder="Property type"
          options={propertyTypes.map(pt => ({ value: pt.id.toString(), label: pt.name}))}
          register={register("propertyTypeId")}
          error={errors.propertyTypeId?.message}
        />
        <Select
          id="sale-type"
          placeholder="Sale type"
          options={saleTypes.map(st => ({ value: st.id.toString(), label: st.name }))}
          register={register("saleTypeId")}
          error={errors.saleTypeId?.message}
        />
        <Input
          id="property-description"
          placeholder="Description"
          type="textarea"
          register={register("description")}
          error={errors.description?.message}
        />
        <Input
          id="property-rooms"
          placeholder="Rooms"
          type="number"
          register={register('roomCount', {valueAsNumber: true})}
          error={errors.roomCount?.message}
        />
        <Input
          id="property-bathrooms"
          placeholder="Bathrooms"
          type="number"
          register={register('bathroomCount', {valueAsNumber: true})}
          error={errors.bathroomCount?.message}
        />
        <Input
          id="property-size"
          placeholder="Size in square meters"
          type="float"
          register={register('sizeInSquareMeters', {valueAsNumber: true})}
          error={errors.sizeInSquareMeters?.message}
        />
        
        <p>Amenities:</p>
        <div className="flex flex-col gap-2">
          {improvements.map((improvement) => (
            <label key={improvement.id} className="flex items-center gap-2">
              <input 
                type="checkbox" 
                id={`amenity-${improvement.id}`} 
                value={improvement.id}
                onChange={(e) => handleAmenityChange(improvement.id, e.target.checked)}
                checked={watchedAmenities?.includes(improvement.id) || false}
              />
              <span>{improvement.name}</span>
            </label>
          ))}
        </div>

        <Input
          id="property-price"
          placeholder="Price"
          type="number"
          register={register('price', {valueAsNumber: true})}
          error={errors.price?.message}
        />

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Current Images:
            </label>
        {/* Current Images Section - Only show when editing */}
        
          <>
            <div className="grid grid-cols-2 gap-3">
              {id && currentImages.length > 0 && (
              currentImages.map((image) => (
                <ImagePreview image={image} onDelete={handleDeleteCurrentImage} />)
              ))}

              {newImages.map((image) => (
              <ImagePreview image={image} onDelete={handleDeleteNewImage} />
            ))}
            </div>
          </>
        
        
        </div>

        <div className="space-y-2">
          <label htmlFor="property-image" className="block text-sm font-medium text-gray-700">
            {id ? "Add More Images:" : "Images:"}
          </label>
          <input 
            type="file" 
            accept="image/png, image/jpeg" 
            id="property-image" 
            multiple 
            onChange={handleNewImagesChange}
            required={!id && currentImages.length === 0}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#EBF2EB] file:text-[#619154] hover:file:bg-[#D6E5D1]"
          />
        </div>
        <Submit
          formId="property-form"
          submitText={isSubmitting ? "Saving..." : (id ? "Update Property" : "List Property")}
          disabled={isSubmitting}
        />
      </form>
    </div>
  )
}

export default ManageProperty