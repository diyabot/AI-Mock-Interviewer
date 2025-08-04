"use client";

import { db } from '@/utils/db';
import { UserAnswer } from '@/utils/schema';
import { eq } from 'drizzle-orm';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronsUpDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';


function Feedback() {
  const { interviewId } = useParams();
  const [feedbackList, setFeedbackList] = useState([]);
  const router=useRouter();

  useEffect(() => {
    const GetFeedback = async () => {
      const res = await db
        .select()
        .from(UserAnswer)
        .where(eq(UserAnswer.mockIdRef, interviewId))
        .orderBy(UserAnswer.id);

      setFeedbackList(res);
    };

    if (interviewId) GetFeedback();
  }, [interviewId]);

  return (
    <div className='p-10'>
      

      {feedbackList?.length==0?
      <h2 className='font-bold text-xl text-gray-500 mt-2'>No Interview Feedback Record</h2>
       :
      <>
      <h2 className='text-3xl font-bold text-green-700'>Congratulations!!</h2>
      <h2 className='font-bold text-2xl mt-2'>Here is your interview feedback</h2>


      <h2 className='text-blue-900 text-lg my-3'>
        Your overall interview rating: <strong>8/10</strong>
      </h2>
      <h2 className='text-sm text-gray-600'>
        Find below each interview question with your answer and feedback.
      </h2>

      {feedbackList?.map((item, index) => (
        <Collapsible key={index} className='mt-7'>
        <CollapsibleTrigger className='p-2 flex gap-7 justify-between bg-secondary rounded-l-lg w-full text-left my-2'>
         {item.question}<ChevronsUpDown className='h-5 w-5'/>
        </CollapsibleTrigger>
        <CollapsibleContent>
            <div className='flex-col flex gap-2'>
                <p className='p-2 border rounded-lg bg-red-50 text-sm'><strong>Your Answer:</strong> {item.userAns}</p>
                <p className='p-2 border rounded-lg bg-green-50 text-sm'><strong>Correct Answer:</strong> {item.correctAns}</p>
                <p className='p-2 border rounded-lg bg-blue-100 text-sm'><strong>Feedback:</strong> {item.feedback}</p>
                <p className='p-2 border rounded-lg  text-sm'><strong>Rating:</strong> {item.rating}</p>
                    
            </div>
        </CollapsibleContent>
        </Collapsible>
      ))}

      </>
       }
        <Button className='mt-4' onClick={()=>router.replace('/dashboard')}>Go Home</Button>

    </div>
  );
}

export default Feedback;
