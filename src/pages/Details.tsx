import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { propertyStore } from "@/store/PropertyStore";
import { useEffect, useState } from "react";
import ImageSlider from "@/components/ImageSlider/ImageSlider";
import { useAuth } from "@/hooks/useAuth";
import Modal from "@/components/Modal";
import { offerStore } from "@/store/OfferStore";
import { OFFER_STATUS_TEXT } from "@/constants";
import type { OfferType } from "@/type/types";
import LikeIcon from "@/components/Assets/LikeIcon";
import { favoriteStore } from "@/store/FavoriteStore";

const Details = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const propertyId = searchParams.get("id");
  const {fetchPropertyById, property} = propertyStore();
  const {createOffer, updateOffer, isLoading} = offerStore();
  const {isFavorite, createFavorite, deleteFavorite} = favoriteStore();
  const [currentOffer, setCurrentOffer] = useState<OfferType | null>(null);
  const [offerAmount, setOfferAmount] = useState<number>(0);
  const [offerModalOpen, setOfferModalOpen] = useState<boolean>(false);
  const [, setManageOffersModalOpen] = useState<boolean>(false);
  const [propertyFavorite, setPropertyFavorite] = useState<boolean>(false);
  const auth = useAuth();
  const roles = auth?.roles;
  const user = auth?.user;

  useEffect(() => {
    if (propertyId) {
      fetchPropertyById(parseInt(propertyId));
    }
  }, [propertyId]);

  useEffect(() => {
    if (property && user) {
      const existingOffer = property.offers?.find((offer) => offer.customerId === user.id) || null;
      setCurrentOffer(existingOffer);
      setOfferAmount(existingOffer ? existingOffer.amount : 0);
      isFavorite(property.id).then((fav) => setPropertyFavorite(fav));
    }
  }, [property, user]);

  const handleOfferModal = () => {
    setOfferModalOpen(offerModalOpen => !offerModalOpen);
  };

  const handleCreateOffer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Lógica para crear una nueva oferta
    const newOffer = await createOffer({
      customerId: user?.id || '',
      amount: offerAmount,
      propertyId: property?.id || 0,
      agentId: property?.agentId || ''
    });

    property && (property.offers = [...(property.offers || []), newOffer!]);

    setOfferModalOpen(false);
  };

  const handleUpdateOffer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (currentOffer) {
      await updateOffer({
        ...currentOffer,
        amount: offerAmount
      });

      const existing = property?.offers?.find(offer => offer.id === currentOffer.id);
      if (existing) {
        existing.amount = offerAmount;
      }

      setOfferModalOpen(false);
    }
  };

  const handleIsFavoriteToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (property) {
      try {
        if (propertyFavorite) {
          await deleteFavorite(property.id);
        } else {
          await createFavorite(property.id);
        }
        setPropertyFavorite(!propertyFavorite);
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  }
}

  return (
    property ? (
      <div className="container flex flex-col gap-5 max-w-[928px]">
        <div className="w-full h-[400px] rounded-lg">
        <ImageSlider images={property.images} />
        </div>
        <div>
        <div className="flex items-center justify-between">
            <p className="font-bold text-xl">{property.propertyType?.name} - {property.uniqueCode}</p>
            <button className="p-2 bg-[#EBF2E8] hover:bg-gray-100 rounded-full transition-colors" onClick={handleIsFavoriteToggle}>
                <LikeIcon selected={propertyFavorite} />
            </button>
        </div>
        <p className="text-base">{property.description}</p>
        </div>
        <div>
        <h1 className="text-2xl font-bold mb-4">Property Details</h1>
            <table className="w-full border-collapse">
                <tbody>
                    <tr>
                        <td className="border-t border-b border-gray-300 py-2 w-1/2">
                            <div className="text-base font-medium">Size</div>
                            <div className="text-base font-light">{property.sizeInSquareMeters} m²</div>
                        </td>
                        {property.roomCount>0 && (
                          <td className="border-t border-b border-gray-300 py-2 w-1/2">
                            <div className="text-base font-medium">Rooms</div>
                            <div className="text-base font-light">{property.roomCount} Rooms</div>
                        </td>
                        )}
                    </tr>
                    <tr>
                      {property.bathroomCount>0 && (
                        <td className="border-t border-b border-gray-300 py-2 w-1/2">
                            <div className="text-base font-medium">Bathrooms</div>
                            <div className="text-base font-light">{property.bathroomCount} Bathrooms</div>
                        </td>
                      )}
                        <td className="border-t border-b border-gray-300 py-2 w-1/2">
                            <div className="text-base font-medium">Sale type</div>
                            <div className="text-base font-light">{property.saleType?.name}</div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
        <div>
        <h1 className="text-2xl font-bold mb-4">What this place offers</h1>
        <ul className="grid grid-cols-2 gap-4">
          {property.improvements?.map((improvement) => (
            <li key={improvement.id} className="text-base">{improvement.name}</li>
          ))}
        </ul>
        </div>
        <h1 className="text-2xl font-bold mb-4">Offers</h1>
        <div className="border border-gray-300 rounded-lg overflow-hidden">
            {property.offers?.length === 0 ? (
              <p className="text-center py-4">No offers available</p>
            ) : (
              <table className="text-base w-full">
                  <thead className="border-b border-gray-300">
                      <tr>
                          <th className="py-4 px-4">Client</th>
                          <th className="py-4 px-4">Offer Amount</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-4">Date</th>
                    </tr>
                </thead>
                <tbody className="text-center">
                    {property.offers?.map((offer) => (
                      <tr key={offer.id}>
                        <td className="py-4 px-4">{offer.customerName}</td>
                        <td className="py-4 px-4">{offer.amount} USD</td>
                        <td className="py-4 px-4">{OFFER_STATUS_TEXT[offer.status || 0]}</td>
                        {offer.date && (
                          <td className="py-4 px-4">{new Date(offer.date).toLocaleDateString()}</td>
                        )}
                      </tr>
                    ))}
                </tbody>
            </table>
            )}
        </div>
        
        {/* Botones condicionales */}
        <div className="flex gap-4 mt-4">
          {/* Botón para customers */}
          {roles?.includes('Customer') && (
            <>
            {currentOffer ? (
            <button onClick={handleOfferModal} className="bg-[#619154] text-white px-4 py-2 mx-auto lg:mx-0 w-1/4 md:w-1/4 rounded-lg hover:bg-[#5a8b4c]">
              Edit my Offer
            </button>
          ) : (
            <button onClick={handleOfferModal} className="bg-[#619154] text-white px-4 py-2 mx-auto lg:mx-0 w-1/4 md:w-1/4 rounded-lg hover:bg-[#5a8b4c]">
              Make an Offer
            </button>
          )}
            </>
          )}

          {/* Botón para el agente propietario */}
          {user?.id && property.agentId === user.id && (
            <>
            <Link 
              to={`/manage-listing/${property.id}`}
              className="bg-blue-600 text-white px-auto py-2 mx-auto w-1/1 md:w-1/4 rounded-lg hover:bg-blue-700 text-center transition-colors"
            >
              Edit Listing
            </Link>
            {property.offers && property.offers.length > 0 && (
              <button onClick={() => setManageOffersModalOpen(true)} className="bg-blue-600 text-white px-4 py-2 mx-auto lg:mx-0 w-1/4 md:w-1/4 rounded-lg hover:bg-blue-700 text-center transition-colors">
                Manage Offers
              </button>
              )}
            </>
          )}

          {offerModalOpen && (
            <Modal isOpen={offerModalOpen} onClose={handleOfferModal}>
              <div className="p-4 flex flex-col gap-2">
                <h2 className="text-lg font-bold mb-4">Make an Offer</h2>
                <p className="bg-gray-100 p-2 rounded">Offers at the designated price will most likely be accepted sooner. Once your offer is approved, you will be notified so you can contact the agent.</p>
                <form onSubmit={currentOffer ? handleUpdateOffer : handleCreateOffer} className="flex flex-col gap-4" id="offer-form">
                  <div className="flex flex-col">
                    <label htmlFor="amount" className="mb-2 font-medium">Offer Amount (USD):</label>
                    <input
                      value={offerAmount}
                      onChange={(e) => setOfferAmount(parseFloat(e.target.value))}
                      type="number"
                      id="amount"
                      name="amount"
                      className="border border-gray-300 rounded-lg p-2"
                      min={0}
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    className="bg-[#619154] text-white px-4 py-2 rounded-lg hover:bg-[#5a8b4c] w-full"
                    form="offer-form"
                    disabled={isLoading}
                  >
                    {currentOffer ? ('Update Offer') : ('Submit Offer')}
                  </button>
                  </form>
              </div>
            </Modal>
          )}
        </div>
      </div>
    ) : (
      <div>
        <h1>Property not found</h1>
      </div>
    )
  );
}

export default Details
