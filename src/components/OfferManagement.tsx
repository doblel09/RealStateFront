import { OFFER_STATUS, OFFER_STATUS_TEXT } from '@/constants'
import type { OfferType } from '@/type/types'
import { useState } from 'react';

const OfferManagement = ({ propertyOffers, handleOfferAction, handleOfferModal } : { propertyOffers: OfferType[], handleOfferAction: (id: number, action: 'accept' | 'reject') => void, handleOfferModal: (offers?: OfferType[] | null) => void }) => {
    const [processingOffer] = useState<number | null>(null);
    const hasApprovedOffer = propertyOffers.some(offer => offer.status === OFFER_STATUS.ACCEPTED);
    const isLoading = false;
  return (
    <div className="max-w-2xl">
          {/* ✅ TÍTULO DEL MODAL */}
          <div className="mb-4 pb-3 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Property Offers ({propertyOffers.length})
            </h3>
            {hasApprovedOffer && (
              <p className="text-sm text-green-600 mt-1">
                ✓ One offer has been approved for this property
              </p>
            )}
          </div>

          {/* ✅ LISTA DE OFERTAS */}
          <div className="max-h-96 overflow-y-auto">
            {propertyOffers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No offers available for this property
              </div>
            ) : (
              <div className="space-y-3">
                {propertyOffers.map((offer) => (
                  <div 
                    key={offer.id} 
                    className="p-4 border border-gray-200 rounded-lg bg-gray-50"
                  >
                    {/* ✅ INFORMACIÓN DE LA OFERTA */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {offer.customerName || 'Unknown Customer'}
                        </h4>
                        <p className="text-lg font-semibold text-green-600">
                          ${offer.amount?.toLocaleString() || 'N/A'} USD
                        </p>
                        <p className="text-sm text-gray-500">
                          {offer.date ? new Date(offer.date).toLocaleDateString() : 'No date'}
                        </p>
                      </div>
                      
                      {/* ✅ ESTADO DE LA OFERTA */}
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        offer.status === OFFER_STATUS.ACCEPTED ? 'bg-green-100 text-green-800' :
                        offer.status === OFFER_STATUS.REJECTED ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {OFFER_STATUS_TEXT[offer.status || 0]}
                      </span>
                    </div>

                    {/* ✅ BOTONES ACCEPT/REJECT (CONDICIONALES) */}
                    {!hasApprovedOffer && offer.status === OFFER_STATUS.PENDING && (
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={() => handleOfferAction(offer.id!, 'accept')}
                          disabled={processingOffer === offer.id || isLoading}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processingOffer === offer.id ? 'Processing...' : 'Accept'}
                        </button>
                        
                        <button
                          onClick={() => handleOfferAction(offer.id!, 'reject')}
                          disabled={processingOffer === offer.id || isLoading}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processingOffer === offer.id ? 'Processing...' : 'Reject'}
                        </button>
                      </div>
                    )}

                    {/* ✅ MENSAJE PARA OFERTAS YA PROCESADAS */}
                    {offer.status !== OFFER_STATUS.PENDING && (
                      <div className="mt-3 p-2 bg-gray-100 rounded text-sm text-gray-600 text-center">
                        This offer has been {offer.status === OFFER_STATUS.ACCEPTED ? 'accepted' : 'rejected'}
                      </div>
                    )}

                    {/* ✅ MENSAJE CUANDO HAY OFERTA APROBADA */}
                    {hasApprovedOffer && offer.status === OFFER_STATUS.PENDING && (
                      <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-sm text-blue-700 text-center">
                        Cannot modify - Another offer has been approved
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ✅ BOTÓN CERRAR */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <button
              onClick={() => handleOfferModal()}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
  )
}

export default OfferManagement
