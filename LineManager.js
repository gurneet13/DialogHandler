//const EventEmitter = require('events');
//const { is } = require("express/lib/request");
const { findVal } = require("./helpers/util");
const  GrpcConnector  = require("./helpers/GrpcConnector");
const ThirdPartyAPICaller = require("./helpers/ThirdPartyAPICaller");

class LineManager {

    constructor() {
        console.log("inside line manager")
        this.sessionId = '';
        this.slots = {};
        this.customerInfo = {};
        this.currentQuestion = {};
        this.callFlow = {};
        this.socketCon = null;
        this.grpcConn = new GrpcConnector()
        this.grpcConn.startGrpc()
        this.thirdPartyAPI = new ThirdPartyAPICaller();

    }

    async initDialoge (sessionId, slots, customerInfo, socketConnector) {
        //start with the first question

        //fetch callFLow based on flowId sent inside the customer Info;
        this.callFlow = {
            name: "Whatsapp",
            integrationType: "Chat",
            questions: [
              {
                startnode: true,
                isQuickASR: true,
                type: 'text',
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: false,
                playType: 'TTS',
                captureType: 'DTMF',
                noOfDTMFNeedToCollect: 1,
                isASRTimeout: 1,
                slot: '',
                needToWaitForForCollectAllText: false,
                entityExtraction: [],
                intentExtract: {
                  intent: ["greet"]
                },
                validate: {
                  on_failure: {
                    retryCount: 0,
                    nextQuestion: [
                      'final_fail'
                    ],
                    say: [],
                    messages: [],
                    hardCodedSlots: []
                  },
                  on_success: {
                    nextQuestion: ['condi'],
                    say: [{
                      text:"okay, please wait.."
                    }],
                    customAction: []
                  }
                },
                label: 'Say & Listen',
                questionType: 'STANDARD',
                name: 'welcome',
                question: 'hi, please press 1 or press 2',
                speechRate: 1
              },
              {
                isQuickASR: false,
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: false,
                label: 'API Condition',
                questionType: 'API_CONDITIONAL',
                name: 'condi',
                type: 'API_CONDITIONAL',
                failOver: {
                  nextQuestion: [
                    'final_fail'
                  ],
                  say: [],
                  hardCodedSlots: []
                },
                apiConfig: {
                    url:"https://crm.orbitstack.in/crmServer/products/getProducts",
                    requestType:"POST",
                    body:{},
                    header:{},
                    slotsToCapture:["status","list"]
                },
                conditions:[{
                    name: 'confition1',
                    id: 'd5bf9d89-1dc1-43d2-a374-5a8d2966b6f8',
                    condition: [
                      {
                        id: 'd5de6e84-410a-47b8-931f-156d8fcd5488',
                        key: '{status}',
                        value: 'success'
                      }
                    ],
                    type: 'or',
                }],
                say: [{text:"Please select any one .."}],
                hardCodedSlots: [],
                nextQuestion: [
                  'show_list'
                ]
              },
              {
                startnode: true,
                isQuickASR: false,
                type: 'text',
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: false,
                playType: 'TTS',
                captureType: 'DTMF',
                noOfDTMFNeedToCollect: 1,
                isASRTimeout: 1,
                slot: '',
                needToWaitForForCollectAllText: false,
                entityExtraction: [],
                intentExtract: {
                  //intent: ["greet"]
                },
                validate: {
                  on_failure: {
                    retryCount: 0,
                    nextQuestion: [
                      'getProduct'
                    ],
                    say: [],
                    messages: [],
                    hardCodedSlots: []
                  },
                  on_success: {
                    nextQuestion: ['getProduct'],
                    say: [],
                    customAction: []
                  }
                },
                label: 'Say & Listen',
                questionType: 'STANDARD',
                saveResponseToSlot: true,
                saveResponseToSlotName: "showListResp",
                name: 'show_list',
                question: '{list}', 
                speechRate: 1
              },
              {
                isQuickASR: false,
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: false,
                label: 'API Condition',
                questionType: 'API_CONDITIONAL',
                name: 'getProduct',
                type: 'API_CONDITIONAL',
                failOver: {
                  nextQuestion: [
                    
                  ],
                  say: [],
                  hardCodedSlots: []
                },
                apiConfig: {
                    url:"https://crm.orbitstack.in/crmServer/products/getProduct/{showListResp}",
                    requestType:"POST",
                    body:{},
                    header:{},
                    slotsToCapture:["status","data"]
                },
                conditions:[{
                    name: 'confition1',
                    id: 'd5bf9d89-1dc1-43d2-a374-5a8d2966b6f8',
                    condition: [
                      {
                        id: 'd5de6e84-410a-47b8-931f-156d8fcd5488',
                        key: '{status}',
                        value: 'success'
                      }
                    ],
                    type: 'or',
                }],
                say: [{text:"{data}"}],
                hardCodedSlots: [],
                nextQuestion: [
                  'buttonQ'
                ]
              },
              {
                startnode: true,
                isQuickASR: false,
                type: 'text',
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: false,
                playType: 'TTS',
                captureType: 'DTMF',
                noOfDTMFNeedToCollect: 1,
                isASRTimeout: 1,
                slot: '',
                needToWaitForForCollectAllText: false,
                validate: {
                  on_failure: {
                    retryCount: 0,
                    nextQuestion: [
                      'final_fail'
                    ],
                    say: [],
                    messages: [],
                    hardCodedSlots: []
                  },
                  on_success: {
                    nextQuestion: [],
                    say: [{
                      text:"okay, please wait.."
                    }],
                    customAction: [{
                        payload:"button_1",
                        say: [],
                        nextQuestion:["welcome"]
                    },
                    {
                        payload:"button_2",
                        say: [],
                        nextQuestion:["final_success"]
                    }]
                  }
                },
                buttons:[
                    { 
                        id:"b1",
                        name:"button_1",
                        label:"Go To Start"
                    },
                    { 
                        id:"b2",
                        name:"button_2",
                        label:"End"
                    }
                ],
                label: 'button',
                questionType: 'BUTTON_CONDITIONAL',
                name: 'buttonQ',
                question: 'What do you want ?',
                speechRate: 1
              },
              {
                isQuickASR: false,
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: true,
                isFinal: true,
                type: 'text',
                label: 'Final',
                questionType: 'FINAL',
                name: 'final_success',
                question: 'Thank you for your time'
              },
              {
                isQuickASR: false,
                isNeedToStartASROrDTMFEarly: false,
                isNeedToWaitForTimeout: false,
                isTimeout: false,
                combineDigits: false,
                isTransferCall: true,
                isFinal: true,
                type: 'text',
                label: 'Final',
                questionType: 'FINAL',
                name: 'final_fail',
                question: 'Thank you for your time (FAIL)'
              }
            ]
          
        };  
        this.currentQuestion = this.callFlow.questions[0].startnode ? this.callFlow.questions[0] : this.callFlow.questions[0];
        this.sessionId = sessionId;
        this.slots = slots;
        this.customerInfo = customerInfo;
        this.socketCon = socketConnector
        //socket send message
        console.log("sennding message first ques",this.currentQuestion.question)

        //this.socketCon.to(this.sessionId).emit('bot-response', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId,currentQuestion : this.currentQuestion, slots: this.slots });
        this.socketCon.emit('bot-response', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId,currentQuestion : this.currentQuestion, slots: this.slots });

    }

    //handle the first standard question
    async handleDialoge (messageFromCustomer) {
        try {
            console.log("message from customer", messageFromCustomer);
            console.log("this.currentQuestion.type", this.currentQuestion.questionType);
            //will get response for the question asked
            //perform basic sanity on response
            let santisedMessage = {
                message: messageFromCustomer.toString(),
                intent:""
            }
            //check if saveResponseToSlot is true
            if(this.currentQuestion && this.currentQuestion.saveResponseToSlot) {
                //let tObj = {};
                //tObj[this.currentQuestion.saveResponseToSlotName] = santisedMessage.message;
                await this.addToSlots(this.currentQuestion.saveResponseToSlotName, santisedMessage.message)
                console.log("slots", this.slots);

            }
            
            if(this.currentQuestion && this.currentQuestion.questionType == "BUTTON_CONDITIONAL") {
                await this.isButtonConditional(santisedMessage.message);
                return;
            }
            //send response to the NLP and await intents
            if(this.currentQuestion.isQuickASR) {
                this.grpcConn.emit('SendIntentToNLP', santisedMessage);
            } else {
                if(this.currentQuestion && this.currentQuestion.validate.on_success.customAction && this.currentQuestion.validate.on_success.customAction.length) {
    
                    for(let customAction of this.currentQuestion.validate.on_success.customAction) {
                        if(customAction.payload == santisedMessage){
        
                            //check if something to say
                            if(this.currentQuestion.validate.on_success && this.currentQuestion.validate.on_success.customAction && this.currentQuestion.validate.on_success.customAction.say.length) {
                                for(let message of this.currentQuestion.validate.on_success.customAction.say) {
                                    console.log("message",message);
                                    await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                                }
                            } 
                            let nextQuestion = await this.findNextQuestion(customAction.nextQuestion[0])
                            this.decideActionForNextQuestion(nextQuestion);
                            return;
                        }
                        return;
                    }

                } else {

                    //onFailure
                    if(this.currentQuestion && this.currentQuestion.validate.on_failure && this.currentQuestion.validate.on_failure.say && this.currentQuestion.validate.on_failure.say.length) {
                        for(let message in this.currentQuestion.validate.on_failure.say) {
                            await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                        }
                    }

                    if(!this.currentQuestion || !this.currentQuestion.validate.on_failure.nextQuestion || this.currentQuestion.validate.on_failure.nextQuestion.length == 0) {
                        //no where to go
                        throw "no next question found";
                    }

                    let nextQuestion = await this.findNextQuestion(this.currentQuestion.validate.on_failure.nextQuestion[0]);

                    this.decideActionForNextQuestion(nextQuestion);
                    return;

                }
 
                return true;
            }
    
            this.grpcConn.on('IntentFromNLP', async (intentsFromNLP) => {
                    try {
                        console.log("intentsFromNLP",intentsFromNLP)
                        //based on intents check the call flow for nextQuestion 
    
                        //if intent found that is success
                        //else on failure
                        if(this.currentQuestion && this.currentQuestion.intentExtract && this.currentQuestion.intentExtract.intent && this.currentQuestion.intentExtract.intent.includes(intentsFromNLP)) {
    
                            //onSuccess
                            console.log("In success condition",this.currentQuestion.validate.on_success);
                            //check if something to say
                            if(this.currentQuestion.validate.on_success && this.currentQuestion.validate.on_success.say && this.currentQuestion.validate.on_success.say.length) {
                                for(let message of this.currentQuestion.validate.on_success.say) {
                                    console.log("message",message);
                                    await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                                }
                            }
    
                            if(!this.currentQuestion || !this.currentQuestion.validate.on_success.nextQuestion || this.currentQuestion.validate.on_success.nextQuestion.length == 0) {
                                //no where to go
                                console.log("no next question found");
                                throw "no next question found";
                            }
    
                            let nextQuestion = await this.findNextQuestion(this.currentQuestion.validate.on_success.nextQuestion[0]);
                            console.log("Next Question to go is ", nextQuestion);
                            this.decideActionForNextQuestion(nextQuestion);
                            return true;
    
                        } else {
    
                            //onFailure
                            if(this.currentQuestion && this.currentQuestion.validate.on_failure && this.currentQuestion.validate.on_failure.say && this.currentQuestion.validate.on_failure.say.length) {
                                for(let message in this.currentQuestion.validate.on_failure.say) {
                                    await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                                }
                            }
    
                            if(!this.currentQuestion || !this.currentQuestion.validate.on_failure.nextQuestion || this.currentQuestion.validate.on_failure.nextQuestion.length == 0) {
                                //no where to go
                                throw "no next question found";
                            }
    
                            let nextQuestion = await this.findNextQuestion(this.currentQuestion.validate.on_failure.nextQuestion[0]);
    
                            this.decideActionForNextQuestion(nextQuestion);
                            return;
    
                        }
    
                        //once nextQuestion is found, check what type of question it is and perform the needed logic, like normal question or API or conditional
    
                        //once logic is performed, set it as current question and fill in the appropritate slots required
    
                        //send the appropriate reply back to the user   
                        return true;
                    } catch (error) {
                        throw error;
                    }
            });
    
            this.grpcConn.on('ErrorFromNLP', async (error) => {
                throw error;
            });
            
            return true;
        } catch (error) {
          console.log("error",error)  
        }

    }

    sendMessageAfterASRTimeout(message, interval) {
        console.log("message",message, "interval",interval)
        // if(Array.isArray(message)) {
        //     message = message[0]; 
        // }
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log("sending ASR timeout message now",message)
                //this.socketCon.to(this.sessionId).emit('bot-response', { message: message, type: "text", socketId:this.sessionId,currentQuestion : this.currentQuestion, slots: this.slots });
                this.socketCon.emit('bot-response', { message: message, type: "text", socketId:this.sessionId,currentQuestion : this.currentQuestion, slots: this.slots });
                resolve(true);
            }, interval);
        });
    }

    async findNextQuestion(questionName) {
        if(!this.callFlow || !this.callFlow.questions || this.callFlow.questions.length == 0) {
            return null
        }

        for(let question of this.callFlow.questions) {
            if(question.name === questionName) {
                return question;
            } 
        }

        return null;
     
    }

    addToSlots(key, newSlots) {
        this.slots[key] =  newSlots;
    }

    async checkDynamicSlots(str) {
        let startIndex = str.indexOf("{") || 0;
        let endIndex = str.indexOf("}") || 0;
        let hasSlot = str.substring(startIndex+1, endIndex);

        if(hasSlot !== '' && this.slots && this.slots[hasSlot]) {
            let tURL = str.split("{")
            return `${tURL[0]}${this.slots[hasSlot]}`
        } else {
            return str
        }
        
    }

    // async checkAndReplaceDynamicSlots(str){
    //     var patt = /\{.*?\}/g;
    //     let match ="";
    //     while (match = patt.exec(str)) {
    //       console.log(str.substring(match.index, patt.lastIndex));
    //       str = str.replace(str.substring(match.index, patt.lastIndex), this.slots[str.substring(match.index+1, patt.lastIndex-1)])  
    //     }
    //     return str;
    // }

    async checkAndReplaceDynamicSlots(str){
        var patt = /\{.*?\}/g;
        let match ="";
        //console.log("str",str);
        while (match = patt.exec(str)) {
            //console.log("match",match)
          console.log(str.substring(match.index, patt.lastIndex));
          let sloatVal = this.slots[str.substring(match.index+1, patt.lastIndex-1)];
          if(sloatVal) {
          //console.log("actualVal",sloatVal);
          if(typeof sloatVal == "object") {
              sloatVal = JSON.stringify(sloatVal);
          }
            //console.log("sloatVal",sloatVal);
            str = str.replace(str.substring(match.index, patt.lastIndex),sloatVal );
        }
        }
        console.log("final str",str); 
        return str;
    }

    //to handle api type questions
    async isThirdPartyApiCall() {

        let apiResponse = null;

        if(!this.currentQuestion.apiConfig || !this.currentQuestion.apiConfig.url || this.currentQuestion.apiConfig.url == '' || this.currentQuestion.apiConfig.url == 'undefined') {
            console.log("no config found");
            this.isFinal();
        }

        //check if url has dynamic slots
        let finalURL = await this.checkAndReplaceDynamicSlots(this.currentQuestion.apiConfig.url);
        console.log("finalURL",finalURL);
        if(this.currentQuestion.apiConfig.requestType == "POST") {

            apiResponse = await this.thirdPartyAPI.thirdPartyAPI_Call(this.currentQuestion.apiConfig.requestType, finalURL, this.currentQuestion.apiConfig.body, true, this.currentQuestion.apiConfig.header)
            apiResponse = apiResponse.data;
        } else {

            apiResponse = await this.thirdPartyAPI.thirdPartyAPI_Call(this.currentQuestion.apiConfig.requestType, finalURL, null , true, this.currentQuestion.apiConfig.header)
            apiResponse = apiResponse.data;
        }
        console.log("apiResponse",apiResponse);
        //check what slots to capture and add to slots 
        console.log("this.currentQuestion.apiConfig.slotsToCapture",this.currentQuestion.apiConfig.slotsToCapture)
        for (let resp of this.currentQuestion.apiConfig.slotsToCapture) {
           let responseValue = findVal(apiResponse, resp);
           //responseValue = responseValue.toString(); 
            console.log("responseValue",responseValue)
           if(responseValue && responseValue !== 'undefined') {
                //this.slots = {...this.slots, responseValue}
                this.addToSlots(resp,responseValue);
           }
        }

        console.log("finalSLots",this.slots);
        //check if condition matches based on api response slots
        let isMatch = await this.isConditionMatchBasedOnSlots(this.currentQuestion);
            console.log("isMatch",isMatch)
            if(isMatch) {
                if(this.currentQuestion && this.currentQuestion.say && this.currentQuestion.say.length) {
                    for(let message of this.currentQuestion.say) {
                        console.log("message",message);
                        let timeout = this.currentQuestion.isASRTimeout ? this.currentQuestion.isASRTimeout : 1;
                        let messageToSay = await this.checkAndReplaceDynamicSlots(message.text);
                        await this.sendMessageAfterASRTimeout(messageToSay, (timeout*1000));
                    }
                }
    
                let nextQuestion = await this.findNextQuestion(this.currentQuestion.nextQuestion[0]);
                if(!nextQuestion) {
                    console.log("no next question")
                    this.isFinal();
                }
    
                this.decideActionForNextQuestion(nextQuestion);
    
            } else {
                if(this.currentQuestion && this.currentQuestion.failOver && this.currentQuestion.failOver.say && this.currentQuestion.failOver.say.length) {
                    for(let message of this.currentQuestion.failOver.say) {
                        console.log("message",message);
                        let timeout = this.currentQuestion.isASRTimeout ? this.currentQuestion.isASRTimeout : 1;
                        await this.sendMessageAfterASRTimeout(message.text, (timeout*1000));
                    }
                }
    
                let nextQuestion = await this.findNextQuestion(this.currentQuestion.failOver.nextQuestion[0]);
                if(!nextQuestion) {
                    console.log("no next question")
                    this.isFinal();
                }
    
                this.decideActionForNextQuestion(nextQuestion);
            }
        

    }

    //to handle conditional type questions
    async isConditional() {
        if(!this.currentQuestion.conditions || this.currentQuestion.conditions[0].condition.length == 0) {
            console.log("no condition found");
            this.isFinal();
        }

        let isMatch = await this.isConditionMatchBasedOnSlots(this.currentQuestion) ;

        
        if(isMatch) {
            //success
            //check if something to say
            if(this.currentQuestion && this.currentQuestion.say && this.currentQuestion.say.length) {
                for(let message of this.currentQuestion.say) {
                    console.log("message",message);
                    let timeout = this.currentQuestion.isASRTimeout ? this.currentQuestion.isASRTimeout : 1;
                    await this.sendMessageAfterASRTimeout(message.text, (timeout*1000));
                }
            }

            let nextQuestion = await this.findNextQuestion(this.currentQuestion.nextQuestion[0]);
            if(!nextQuestion) {
                console.log("no next question")
                this.isFinal();
            }

            this.decideActionForNextQuestion(nextQuestion);

        } else {
            //fail
            //check if something to say
            if(this.currentQuestion && this.currentQuestion.failOver && this.currentQuestion.failOver.say && this.currentQuestion.failOver.say.length) {
                for(let message of this.currentQuestion.failOver.say) {
                    console.log("message",message);
                    let timeout = this.currentQuestion.isASRTimeout ? this.currentQuestion.isASRTimeout : 1;
                    await this.sendMessageAfterASRTimeout(message.text, (timeout*1000));
                }
            }

            let nextQuestion = await this.findNextQuestion(this.currentQuestion.failOver.nextQuestion[0]);
            if(!nextQuestion) {
                console.log("no next question")
                this.isFinal();
            }

            this.decideActionForNextQuestion(nextQuestion);
        }

    }


    async isButtonConditional(buttonResponse) {
        console.log("isButtonConditional",buttonResponse);
        console.log("this.currentQuestion",this.currentQuestion);

        if(!this.currentQuestion.buttons || this.currentQuestion.buttons[0].length == 0) {
            console.log("no buttons found");
            this.isFinal();
        }

        if(this.currentQuestion.validate.on_success.nextQuestion.length && this.currentQuestion.validate.on_success.nextQuestion[0]) {
            //check if something to say
            if(this.currentQuestion.validate.on_success && this.currentQuestion.validate.on_success.say && this.currentQuestion.validate.on_success.say.length) {
                for(let message of this.currentQuestion.validate.on_success.say) {
                    console.log("message",message);
                    await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                }
            } 
            if(!this.currentQuestion.validate.on_success.nextQuestion || this.currentQuestion.validate.on_success.nextQuestion.length == 0) {
                //no where to go
                throw "no next question found";
            } 
            let nextQuestion = await this.findNextQuestion(this.currentQuestion.validate.on_success.nextQuestion[0]);
            
            this.decideActionForNextQuestion(nextQuestion);
            return true;
        } else if(this.currentQuestion.validate.on_success.customAction && this.currentQuestion.validate.on_success.customAction.length) {
            console.log("here",this.currentQuestion.validate.on_success.customAction)
            for(let customAction of this.currentQuestion.validate.on_success.customAction) {
                console.log("customAction",customAction)
                if(customAction.payload == buttonResponse){
                    console.log(customAction.payload)

                    //check if something to say
                    if(customAction && customAction.say && customAction.say.length) {
                        for(let message of customAction.say) {
                            console.log("message",message);
                            await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                        }
                    } 
                    let nextQuestion = await this.findNextQuestion(customAction.nextQuestion[0])
                    this.decideActionForNextQuestion(nextQuestion);
                    return;
                }
                //return;
            }
            return;
            //should go to failure here!!!!*******!!!!
            
            //!!!***!!!!!!!!!!
        } else {
            //onFailure
            if(this.currentQuestion.validate.on_failure && this.currentQuestion.validate.on_failure.say && this.currentQuestion.validate.on_failure.say.length) {
                for(let message in this.currentQuestion.validate.on_failure.say) {
                    await this.sendMessageAfterASRTimeout(message.text, (this.currentQuestion.isASRTimeout*1000));
                }
            }
    
            if(!this.currentQuestion.validate.on_failure.nextQuestion || this.currentQuestion.validate.on_failure.nextQuestion.length == 0) {
                //no where to go
                throw "no next question found";
            }
    
            let nextQuestion = await this.findNextQuestion(this.currentQuestion.validate.on_failure.nextQuestion[0]);
    
            this.decideActionForNextQuestion(nextQuestion);
            return;
        }

        return;
  
    }

    async isConditionMatchBasedOnSlots(question) {
        let isMatch = {};
        let condKeys = {};
        for(let cond of question.conditions[0].condition) {
            console.log("cond",cond)
          condKeys[cond.key] = cond.value;
          let slotName = this.getSlotName(cond.key);
          let slotVal = findVal(this.slots, `${slotName}`);
          console.log(slotName)
          console.log(slotVal);
          if(cond.value === slotVal && question.conditions[0].type =='or') {
            return true;
          } else if(cond.value === slotVal && question.conditions[0].type =='and') {
            isMatch[cond.key] = cond.value;      
          } else {
            console.log("nothing to do!!");
          }
      
        }
        return JSON.stringify(isMatch) == JSON.stringify(condKeys) ? true: false;
    }

    //tohandle final question
    isFinal() {
        console.log("sennding message",this.currentQuestion.question)
        //this.socketCon.to(this.sessionId).emit('bot-response', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });
        //this.socketCon.emit('bot-response', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });
        this.socketCon.emit('Final', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });

        //this.socketCon.to(this.sessionId).emit('Final', { message: "Bye", type: "text",socketId:this.sessionId,currentQuestion : this.currentQuestion, slots: this.slots });
        //this.socketCon.leave(this.sessionId);
        console.log(this.currentQuestion.questionType)
        this.currentQuestion = null;
    }

    // findVal = (object, key) => {
    //     let that = this;
    //     var value;
    //     Object.keys(object).some(function (k) {
    //       if (k === key) {
    //         value = object[k];
    //         return true;
    //       }
    //       if (object[k] && typeof object[k] === "object") {
    //         value = findVal(object[k], key);
    //         return value !== undefined;
    //       }
    //     });
    //     return value;
    // };

    getSlotName(str){
        return str.replace(/[{}]/g, "")
    } 

    async decideActionForNextQuestion(nextQuestion) {
        console.log("In decideActionForNextQuestion", nextQuestion);
        try {

            if(!nextQuestion) {
                throw "no final question found";
            }

            this.currentQuestion = nextQuestion;

            if(this.currentQuestion.questionType == 'STANDARD') {
                //check if question has a slot mentioned in it, if yes check if we can find it in our slots
                //let slotName = this.getSlotName(this.currentQuestion.question);
                console.log(this.currentQuestion.question);
                let slotVal = await this.checkAndReplaceDynamicSlots(this.currentQuestion.question);
                console.log("slotVal",slotVal);
                if(slotVal) {
                    //this is a dynamic list case
                    console.log("sennding message slotVal",slotVal)
                    //this.socketCon.to(this.sessionId).emit('bot-response', { message: slotVal, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });
                    this.socketCon.emit('bot-response', { message: slotVal, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });

                } else {
                    console.log("sennding message slotVal else ",this.currentQuestion.question)

                    //this.socketCon.to(this.sessionId).emit('bot-response', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });
                    this.socketCon.emit('bot-response', { message: this.currentQuestion.question, type: "text",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });

                }
            
            } else if(this.currentQuestion.questionType == 'CONDITIONAL') {
                
                await this.isConditional();
            
            } else if(this.currentQuestion.questionType == 'API_CONDITIONAL') {
                
                await this.isThirdPartyApiCall();

            } else if(this.currentQuestion.questionType == 'BUTTON_CONDITIONAL') {

                //let slotName = this.getSlotName(this.currentQuestion.question);
                let slotVal = await this.checkAndReplaceDynamicSlots(this.currentQuestion.question);
                if(slotVal) {
                    //this is a dynamic list case
                    console.log("sennding message button slotVal",slotVal)

                    //this.socketCon.to(this.sessionId).emit('bot-response', { message: slotVal, type: "button",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });
                    this.socketCon.emit('bot-response', { message: slotVal, type: "button",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });

                } else {
                    console.log("sennding message button else slotVal",slotVal)

                    //this.socketCon.to(this.sessionId).emit('bot-response', { message: this.currentQuestion.question, type: "button",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });
                    this.socketCon.emit('bot-response', { message: this.currentQuestion.question, type: "button",socketId:this.sessionId, currentQuestion : this.currentQuestion, slots: this.slots });

                }

            } else if(this.currentQuestion.questionType == 'FINAL') {
               
                this.isFinal();

            } else {

                console.log("Nothing matched for nextQuestion")
            
                //kill the socket connection !!!!!!!!!!
                throw "Nothing matched for nextQuestion";
            }
        } catch (error) {
            console.log(error)   
        }
    }

    async checkForErrors() {
        if(!this.callFlow || !this.callFlow.questions || !this.callFlow.questions.length) {
            return {
                err: "No Call Flow Found"
            }
        }

        if(!this.sessionId || this.sessionId == "undefined") {
            return {
                err: "No Session Id Found"
            }
        }

        if(!this.slots) {
            return {
                err: "No Slots Found"
            }
        }
    }

    distroyInstance() {

    }
}

module.exports = LineManager;