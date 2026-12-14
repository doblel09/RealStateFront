import ListHouseContainer from '@/components/Signup/ListHouseContainer'
import useTitle from '@/hooks/useTitle'
import { useEffect } from 'react'
import { propertyStore } from '@/store/PropertyStore'
import Property from '@/components/Home/Property'

function HomePage() {
  const {fetchProperties, data } = propertyStore()
  useEffect(() => {
     fetchProperties(null)
  }, [])

  useTitle('Real State App - Home Page')
  return (
    <div className='w-full'>        
      <h1 className="text-2xl font-bold">Homes for you</h1>
      <ListHouseContainer>
        {data?.properties?.map((property) => (
          <Property key={property.id} {...property} />
        ))}
      </ListHouseContainer>
      
    </div>
  )
}

export default HomePage
