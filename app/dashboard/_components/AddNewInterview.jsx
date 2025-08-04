// "use client"
// import React, { useState } from 'react'
// import {v4 as uuidv4} from 'uuid';
// import {
//     Dialog,
//     DialogContent,
//     DialogDescription,
//     DialogHeader,
//     DialogTitle,
//     DialogTrigger,
//   } from "@/components/ui/dialog"
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Textarea } from '@/components/ui/textarea'
// import { chatSession } from '@/utils/GeminiAIModal'
// import { LoaderCircle } from 'lucide-react'
// import { MockInterview } from '@/utils/schema'
// import { useUser } from '@clerk/nextjs';
// import moment from 'moment/moment';
// import { db } from '@/utils/db';
// import { useRouter } from 'next/navigation';
// function AddNewInterview() {
//     const [openDailog, setOpenDailog]=useState(false)
//     const [jobPosition, setJobPosition]=useState();
//     const [jobDesc, setJobDesc]=useState();
//     const [jobExperience, setJobExperience]=useState();
//     const [loading, setLoading]=useState(false);
//     const [jsonResponse, setJsonResponse]=useState([]);
//     const router=useRouter();
//     const {user}=useUser();

//     const onSubmit=async(e)=>{
//         setLoading(true);
//         e.preventDefault();;
//         console.log(jobPosition, jobDesc, jobExperience)
        
//         const InputPrompt="Based on the given details— Job Description: "+jobPosition+", Job Description: "+jobDesc+", Job Experience: "+jobExperience+"— generate "+process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT+" interview questions along with their answers in JSON format."

//         const result = await chatSession.sendMessage(InputPrompt);
//         const MockJsonResp=(result.response.text()).replace('```json','').replace('```','')
//         console.log(JSON.parse(MockJsonResp));
//         setJsonResponse(MockJsonResp);

//     if(MockJsonResp){
//         const resp=await db.insert(MockInterview)
//         .values({
//             mockId:uuidv4(),
//             jsonMockResp:MockJsonResp,
//             jobPosition: jobPosition,
//             jobDesc: jobDesc,
//             jobExperience: jobExperience,
//             createdBy:user?.primaryEmailAddress?.emailAddress,
//             createdAt:moment().format('DD-MM-yyyy')
//         }).returning({mockId:MockInterview.mockId});

//         console.log("Inserted ID:", resp)

//         if(resp){
//             setOpenDailog(false);
//             router.push('/dashboard/interview/'+resp[0]?.mockId)
//         }

//         }
//         else{
//             console.log("Error");
//         }
        
//         setLoading(false);
//     }

//   return (
//     <div>
//         <div className='p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all'
//         onClick={()=>setOpenDailog(true)}>
//             <h2 className='text-lg text-center'>+ Add New</h2>
//         </div>
//         <Dialog open={openDailog}>
//             <DialogContent className="!max-w-2xl w-full">
//                 <DialogHeader>
//                     <DialogTitle className="text-2xl">Tell us more about your Job Interview</DialogTitle>
//                 </DialogHeader>
//                 <div className='text-gray-550'>
//                     <h2 className="text-lg">
//                         Add details about your Job position/role, Job description, and Years of experience
//                     </h2>
//                     <form onSubmit={onSubmit}>
//                         <div className='mt-7 my-3'>
//                             <label>Job Role/Position</label>
//                             <Input className="w-full" placeholder="Ex. Full Stack Developer" required
//                             onChange={(event)=>setJobPosition(event.target.value)}/>
//                         </div>
//                         <div className='my-3'>
//                             <label>Job Description/ Tech Stack</label>
//                             <Textarea className="w-full" placeholder="Ex. React, Angular, NodeJS, MySql etc.." required
//                             onChange={(event)=>setJobDesc(event.target.value)}/>
//                         </div>
//                         <div className='my-3'>
//                             <label>Years of Experience</label>
//                             <Input className="w-full" placeholder="Ex. 5" type="number" max="30" required
//                             onChange={(event)=>setJobExperience(event.target.value)}/>
//                         </div>
//                         <div className='flex gap-5 justify-end'>
//                             <Button type="submit" disabled={loading}>
//                                 {loading?
//                                     <>
//                                     <LoaderCircle className='animate-spin'/>'Generating from AI'
//                                     </>
//                                     :'Start Interview'
//                                 }
//                             </Button>
//                             <Button type="button" variant="ghost" onClick={()=>setOpenDailog(false)}>Cancel</Button>
//                         </div>
//                     </form>
//                 </div>
//             </DialogContent>
//         </Dialog>


//     </div>
//   )
// }

// export default AddNewInterview
"use client"

import React, { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { chatSession } from '@/utils/GeminiAIModal'
import { LoaderCircle } from 'lucide-react'
import { MockInterview } from '@/utils/schema'
import { useUser } from '@clerk/nextjs'
import moment from 'moment/moment'
import { db } from '@/utils/db'
import { useRouter } from 'next/navigation'

function AddNewInterview() {
  const [openDailog, setOpenDailog] = useState(false)
  const [jobPosition, setJobPosition] = useState("")
  const [jobDesc, setJobDesc] = useState("")
  const [jobExperience, setJobExperience] = useState("")
  const [loading, setLoading] = useState(false)
  const [jsonResponse, setJsonResponse] = useState([])
  const router = useRouter()
  const { user } = useUser()

  const fixBrokenJson = (str) => {
    try {
      return JSON.parse(str)
    } catch (e) {
      const fixed = str
        .replace(/,\s*}/g, '}')
        .replace(/,\s*]/g, ']')
        .replace(/\n/g, '')
        .trim()
      return JSON.parse(fixed)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const prompt = `
You are a JSON API. Based on the following details:
- Job Role: ${jobPosition}
- Job Description: ${jobDesc}
- Years of Experience: ${jobExperience}

Return exactly ${process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT} mock interview questions with answers.
Only return raw JSON in the format:
{
  "questions": [
    {
      "question": "string",
      "answer": "string"
    }
  ]
}
No markdown, no explanation, no comments.`

    try {
      const result = await chatSession.sendMessage(prompt)
      const rawText = await result.response.text()
      console.log("Raw Gemini response:\n", rawText)

      const cleaned = rawText
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim()

      const parsed = fixBrokenJson(cleaned)
      console.log("Parsed JSON:", parsed)
      const questionArray = parsed?.questions || []
      setJsonResponse(questionArray)

      const resp = await db.insert(MockInterview).values({
        mockId: uuidv4(),
        jsonMockResp: JSON.stringify(questionArray),
        jobPosition,
        jobDesc,
        jobExperience,
        createdBy: user?.primaryEmailAddress?.emailAddress,
        createdAt: moment().format('DD-MM-yyyy')
      }).returning({ mockId: MockInterview.mockId })

      console.log("Inserted ID:", resp)

      if (resp) {
        setOpenDailog(false)
        router.push('/dashboard/interview/' + resp[0]?.mockId)
      }

    } catch (err) {
      console.error("Something went wrong:", err)
      alert("Something went wrong! Please try again or rephrase your input.")
    }

    setLoading(false)
  }

  return (
    <div>
      <div
        className='p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all'
        onClick={() => setOpenDailog(true)}
      >
        <h2 className='text-lg text-center'>+ Add New</h2>
      </div>

      <Dialog open={openDailog}>
        <DialogContent className="!max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Tell us more about your Job Interview
            </DialogTitle>
            <DialogDescription>
              Provide job details to generate mock interview questions.
            </DialogDescription>
          </DialogHeader>

          <div className='text-gray-550'>
            <h2 className="text-lg">
              Add details about your Job position/role, Job description, and Years of experience
            </h2>

            <form onSubmit={onSubmit}>
              <div className='mt-7 my-3'>
                <label>Job Role/Position</label>
                <Input
                  className="w-full"
                  placeholder="Ex. Full Stack Developer"
                  required
                  value={jobPosition}
                  onChange={(e) => setJobPosition(e.target.value)}
                />
              </div>

              <div className='my-3'>
                <label>Job Description/ Tech Stack</label>
                <Textarea
                  className="w-full"
                  placeholder="Ex. React, Angular, NodeJS, MySql etc.."
                  required
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                />
              </div>

              <div className='my-3'>
                <label>Years of Experience</label>
                <Input
                  className="w-full"
                  placeholder="Ex. 5"
                  type="number"
                  max="30"
                  required
                  value={jobExperience}
                  onChange={(e) => setJobExperience(e.target.value)}
                />
              </div>

              <div className='flex gap-5 justify-end'>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <LoaderCircle className='animate-spin mr-2' />
                      Generating from AI...
                    </>
                  ) : (
                    'Start Interview'
                  )}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setOpenDailog(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AddNewInterview
