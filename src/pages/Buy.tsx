import Property from "@/components/Home/Property"
import ListHouseContainer from "@/components/Signup/ListHouseContainer"
  import { propertyStore } from "@/store/PropertyStore"
import useTitle from "@/hooks/useTitle"
import { useEffect } from "react"

const Buy = () => {
  const {fetchProperties, data } = propertyStore()
  useTitle("Buy Properties");
  useEffect(() => {
     fetchProperties(["saleTypeId=1"])
  }, [])
  
  

  return (
    <div className='w-full'>        
      <h1 className="text-2xl font-bold">Properties for sale</h1>
      <ListHouseContainer>
      {data?.properties?.map((p) => (
          <Property {...p} />
        ))}
      </ListHouseContainer>
    </div>
  )
}

export default Buy
