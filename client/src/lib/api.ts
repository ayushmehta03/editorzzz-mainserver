const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://166.0.242.53:1100";

async function apiRequest(
  endpoint: string,
  options?: RequestInit
) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error: any = new Error(
      data?.message || data?.error || `Error ${res.status}`
    );

    error.status = res.status;
    error.data = data;

    throw error;
  }

  return data;
}

export function registerUser(data: any) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateinfo(data: any) {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    return apiRequest("/api/update/info", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify(data)
    });
}


  

    
      export function verifyPhone(data:any){
        return apiRequest("/api/auth/verify-phone",{
                    method:"POST",
                    body:JSON.stringify(data)

        })

       
}









export function resendPhoneOtp(data: any) {
  return apiRequest("/api/auth/resend-phone-otp", {
    method: "POST",
    body: JSON.stringify(data),
  });
}





function getToken() {
  return typeof window !== "undefined"
    ? localStorage.getItem("token")
    : null;
}


export function ForgotPassword(data:any){
  return apiRequest("/api/auth/forgot-password",{
    method:"POST",
    body:JSON.stringify(data),
  });
  
}

export function ResetPassword(data:any){
  return apiRequest("/api/auth/reset-password",{
    method:"POST",
    body:JSON.stringify(data),
  });
}

export function checkPhoneCooldown(data: { user_id?: string; identifier?: string }) {
  const params: Record<string, string> = {};
  
  if (data.user_id) params.user_id = data.user_id;
  if (data.identifier) params.identifier = data.identifier;

  const queryString = new URLSearchParams(params).toString();
  
  return apiRequest(`/api/auth/phone-cooldown?${queryString}`, {
    method: "GET",
  });
}


export function getFeed(page: number = 1, limit: number = 10) {
  return apiRequest(`/api/feed?page=${page}&limit=${limit}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}

export function toggleLike(submissionId: string) {
  return apiRequest(`/api/submissions/${submissionId}/like`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}
export function trackView(id: string) {
  return apiRequest(`/api/submissions/${id}/view`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}

export function getMe() {
  

  return apiRequest("/api/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}

export function addSuggestion(submissionId: string, text: string) {
  return apiRequest(`/api/submissions/${submissionId}/suggestions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ text }),
  });
}

export function getSuggestions(
  submissionId: string,
  page: number = 1,
  limit: number = 10
) {
  return apiRequest(
    `/api/submissions/${submissionId}/suggestions?page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`, 
      },
    }
  );

}




export function addReply(suggestionId:string,text:string){
  return apiRequest(`/api/suggestions/${suggestionId}/replies`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ text }),
  });
}



export function getReply(
  suggestionId: string,
  page: number = 1,
  limit: number = 10
) {
  return apiRequest(
    `/api/suggestions/${suggestionId}/replies?page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`, 
      },
      
    }
  );

}



export function getUserById(id: string) {
  const token = getToken();
  return apiRequest(`/api/user/${id}`, {
    method: "GET",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
}

export function getActiveTournaments() {
  return apiRequest("/api/active-tournaments", {
    method: "GET",
     
  });
}

export function getCompletedTournaments(){
  return apiRequest("/api/completed-tournaments", {
    method: "GET",
     
  });
}



export function getTournamentById(id: string) {
  return apiRequest(`/api/tournament/${id}`, {
    method: "GET",
   
  });
}



export function getTournamentLeaderboard(id: string) {
  return apiRequest(`/api/leaderboard/${id}`, {
    method: "GET",
   
  });
}



export function submitDesign(
  tournamentId: string,
  data: {
    title: string;
    media_url: string;
  }
) {
  return apiRequest(`/api/submit/${tournamentId}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(data),
  });
}
export function registerTournament(id: string) {
  return apiRequest(`/api/contest/register/${id}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });
}

export function reportpost(id: string, data: any) {
  return apiRequest(`/api/report/${id}`, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      Authorization: `Bearer ${getToken()}`,
      "Content-Type": "application/json",
    },
  });
}

export function getMyTournaments() {
  return apiRequest("/api/my-tournaments", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });
}


export function getMyProfile() {
  return apiRequest("/api/me", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });
}

export function updateProfile(data: any) {
  return apiRequest("/api/profile/update", {
    method: "PUT",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    }
  });
}

export function getMyPosts(){
  return apiRequest("/api/profile/posts",{
    method:"GET",
     headers: {
      Authorization: `Bearer ${getToken()}`
    }
  })
}

export function getVotingContests(){
  return apiRequest("/api/live-voting-contest",{
    method:"GET",
    headers:{
       Authorization: `Bearer ${getToken()}`

    }
  })
}

export function getVotingTournamentBySlug(slug: string) {
  return apiRequest(`/api/vote/contest/${slug}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}
export function getVotingSubmissions(
  tournamentId: string,
  page: number = 1,
  limit: number = 12
) {
  return apiRequest(
    `/api/vote/${tournamentId}/submissions?page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        "Content-Type": "application/json",
      },
    }
  );
}

export function castVote(tournament_id: string, submissionId: string) {
  return apiRequest(`/api/vote/${tournament_id}/${submissionId}`, {
    method: "POST", 
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}

export function getVoteLeaderBoard(id:string){
  return apiRequest(`/api/vote/leaderboard/${id}`,{
    method:"GET",
     headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  })
    
    
  }

export function getVote(tournamentId: string) {
  return apiRequest(`/api/vote/submissions/${tournamentId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}



export function trackSubmissionState(id: string) {
  return apiRequest(`/api/submission_state/${id}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${getToken()}`,
    },
  });
}
export function updateSubmission(tournamentId: string, newMediaUrl: string) {
  return apiRequest(`/api/tournaments/${tournamentId}/submissions/media`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ 
      new_media_url: newMediaUrl 
    }),
  });
}

export function getFeatureedPost(){
  return apiRequest(`/api/get-featurepost`,{
    method:"GET",
     headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
   
  })
}