import PersonLogo from '@/assets/person-button.svg';
import type { AgentType } from '@/type/types';
import { Link } from 'react-router-dom';
import { getBlobUrl } from '@/lib/blob';


const AgentResult = ({ id, firstName, lastName, phone, email, propertyCount, profilePicture }: AgentType) => {
    const getProfilePicture = (picture: string | null) => {
    return getBlobUrl(picture) ?? PersonLogo;
    };

  return (
        <Link to={`/agent/${id}`}>
                <li key={id} className="flex items-center gap-4">
                    <img src={getProfilePicture(profilePicture)} alt={`${firstName} ${lastName}`} className="w-16 h-16 rounded-full" />
                    <div className="flex flex-col">
                        <span className="font-bold">{`${firstName} ${lastName}`}</span>
                        <span className="text-sm text-gray-600">{phone}</span>
                        <span className="text-sm text-gray-600">{email}</span>
                        {propertyCount > 0 && (
                            <span className="text-sm text-gray-600">Properties: {propertyCount}</span>
                        )}
                    </div>
                </li>
         </Link>
  )
}

export default AgentResult
