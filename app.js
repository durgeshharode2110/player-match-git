const express = require('express');
const app = express() ;
const {open} = require('sqlite');
const sqlite3 = require('sqlite3');
const path  = require('path');
const dbPath = path.join(__dirname,'cricketMatchDetails.db');

app.use(express.json())
let db = null;
const intitalizeDBAandServer=async()=>{
    try{
    db= await open({
         filename:dbPath,
         driver:sqlite3.Database
     })
     app.listen(5005,()=>{
         console.log(`Server Running at http://localhost:5005/`) 
    })
}
catch(e){
    console.log(`DB error : '${e}'`);
    process.exit(1);

}

}
intitalizeDBAandServer();

// GET PLAYERS API 1

app.get ('/players/',async(request,response)=>{
    const getPlayerDetails = `SELECT * FROM player_details`;
    let playersArray = await db.all(getPlayerDetails)
    let playerJSONArray = playersArray.map(eachPlayer =>({playerId:eachPlayer.player_id,playerName:eachPlayer.player_name}));
    response.send(playerJSONArray)
})

// GET PLAYER API 2 

app.get('/players/:playerId/',async(request,response)=>{
    const {playerId} = request.params;
    let playerQuery = `SELECT *  From player_details where player_id like '${playerId}'`;
    let player = await db.get(playerQuery);
    let playerJSON = {playerId:player.player_id,playerName:player.player_name}
    response.send(playerJSON);
});


// UPDATE PLAYER DETAILS API 3

app.put('/players/:playerId/',async(request,response)=>{
    const {playerId} = request.params;
    const {playerName} = request.body;
    let updatePlayer = ` UPDATE player_details 
                         SET 
                             player_name  = '${playerName}'
                        where player_id  = '${playerId}';`;
    await db.run(updatePlayer);
    response.send(`Player Details Updated`);                    

})


// GET MATCH DETAILS WITH MATCH-ID API-4
app.get('/matches/:matchId/',async(request,response)=>{
    let {matchId} = request.params;
    let getMatchSqlQuery = `SELECT *
                           FROM  match_details
                           Where match_id like '${matchId}';`;
    let matchDetails = await db.get(getMatchSqlQuery) ;
    let match = {matchId:matchDetails.match_id,match:matchDetails.match,year:matchDetails.year}
    response.send(match);

});


// GET all matches details for A player API 5

app.get('/players/:playerId/matches',async(request,response)=>{
    let {playerId} = request.params;
    let getMatchDetailsForPlayerQuery = `SELECT  match_id as matchId,match,year
                                         FROM player_match_score natural join match_details
                                         where player_id like '${playerId}';`;

   let match_details = await db.all(getMatchDetailsForPlayerQuery);   ;
   response.send(match_details)                                  

})

// GET player details for specific match  API 6

app.get('/matches/:matchId/players',async(request,response)=>{
    const {matchId} = request.params;
    let getplayersDetailsforAMatchQuery  = `
    
                                        SELECT player_details.player_id as playerId,player_details.player_name as playerName 
                                        FROM (match_details inner join player_match_score 
                                        on match_details.match_id=player_match_score.match_id) as t1 inner join player_details on
                                        t1.player_id = player_details.player_id
                                        where match_details.match_id = '${matchId}' ; `;



    let all_details = await db.all(getplayersDetailsforAMatchQuery);
    response.send(all_details)                                    
})

// GET Total score by each player API 7

app.get('/players/:playerId/playerScores',async(request,response)=>{
    let {playerId} = request.params;
    let getEachPlayerScoresQuery = `select player_details.player_id as playerId,player_details.player_name as playerName,sum(player_match_score.score) as totalScore,sum(player_match_score.fours) as totalFours,sum(player_match_score.sixes) as totalSixes
                                    FROM player_match_score inner join  player_details 
                                   on player_match_score.player_id = player_details.player_id
                                   where player_match_score.player_id = '${playerId}'
                                   `;
    let result = await db.get(getEachPlayerScoresQuery)  
    response.send (result)                            
});
module.exports = app;

 


