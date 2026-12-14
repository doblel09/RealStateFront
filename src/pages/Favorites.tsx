import { favoriteStore } from "@/store/FavoriteStore";
import ListHouseContainer from '@/components/Signup/ListHouseContainer'
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import Property from "@/components/Home/Property";


const Favorites = () => {
 const {favoriteProperties, fetchFavoritesByCustomer} = favoriteStore();
   const auth = useAuth();
   const roles = auth?.roles;

 useEffect(() => {
    if(roles?.includes("Customer")){
      fetchFavoritesByCustomer();
    }
 }, [roles]);

  return favoriteProperties.length > 0 ? (
    <div className='w-full'>        
      <h1 className="text-2xl font-bold">My favorite listings</h1>
      <ListHouseContainer>
        {favoriteProperties.map((property) => (
          <Property key={property.id} {...property} />
        ))}
      </ListHouseContainer>
    </div>
  ) : (
    <div className='w-full'>
      <h1 className="text-2xl font-bold">My favorites listings</h1>
      <p>No favorite listings found.</p>
    </div>
  );
}

export default Favorites;

