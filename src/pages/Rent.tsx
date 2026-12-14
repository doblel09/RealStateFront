import Property from "@/components/Home/Property"
import ListHouseContainer from "@/components/Signup/ListHouseContainer"
import useTitle from "@/hooks/useTitle"
import { useEffect } from "react"
import { propertyStore } from "@/store/PropertyStore"

const Rent = () => {
  const {fetchProperties, data } = propertyStore()
  useTitle("Rent Properties");
  useEffect(() => {
     fetchProperties(["saleTypeId=2"])
  }, [])

  return (
    <div className='w-full'>        
      <h1 className="text-2xl font-bold">Properties for Rent</h1>
      <ListHouseContainer>
      {data?.properties?.map((p) => (
          <Property {...p} />
        ))}
      </ListHouseContainer>
    </div>
  )
}

export default Rent