import AgentResult from "@/components/Agents/AgentResult";
import { agentStore } from "@/store/AgentStore";
import { useEffect } from "react";

const Agents = () => {
  const {agents, fetchAgents} = agentStore();

  useEffect(() => {
    fetchAgents();
  }, []);

  return (
    <div className="w-full">
      <h1 className="text-2xl font-bold pb-6">Find an Agent</h1>
      <ul className="flex flex-col gap-3 list-none p-0 m-0 space-y-4">
        {agents.map(agent => (
          <AgentResult key={agent.id} {...agent} />
        ))}
      </ul>
    </div>
  )
}

export default Agents
