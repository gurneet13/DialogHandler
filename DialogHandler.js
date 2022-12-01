const { Server } = require("socket.io");
const HashMap = require('hashmap');
const  LineManager  = require("./LineManager");
//const { config, mongo, momenttz } = require("./helpers/util");

var map = new HashMap();

class DialogHandler {

    constructor(serverCon) {
        this.socketConnection = new Server(serverCon,{'pingTimeout': 7000, 'pingInterval': 3000});
        //this.lineManager = null;
        // setInterval(()=> {
        //     console.log(Object.keys(this.socketConnection.sockets.sockets));
        // },1000);
        this.socketConnection.on('connection', (socket) => {
            console.log('Bot Is Connected');
            socket.emit('welcome', { message: 'Welcome!', id: socket.id });

            // socket.on('registerUser', (userData) => {
            //     //check if id present in hashmap if not then add 
            //     console.log("registerUser",userData)
            //     let userPresent = map.get(userData.id);
                


            //     if(!userPresent) {
            //         console.log("new user");
            //         let lineManager = new LineManager();
            //         map.set(userData.id, lineManager);
            //         socket.join(userData.id);
            //         lineManager.initDialoge(userData.id, baseSlots, customerData, this.socketConnection);
            //     } else {
            //         console.log("old user")
            //         userPresent.initDialoge(userData.id, baseSlots, customerData, this.socketConnection);
            //     }
                
                
            // });

            socket.on('bot-question-response', async (userData) => {
                
                //handle the object if some error ocurs i.e destroy the linemanger obj
                try {
                    console.log("bot-question-response",userData);

                    let userPresent = map.get(userData.id);
                    if(!userPresent) {
                        console.log("new user");
                        let baseSlots = {
                            //"isNewCustomer": userPresent ? true: false,
                            "customerName": userData.customerName,
                            "customerPhone": userData.customerPhone
                        }
        
                        let customerData = {
                            name: userData.customerName,
                            phone: userData.customerPhone,
                            conversationFlowId: userData.flowId 
                        }

                        let lineManager = new LineManager();
                        map.set(userData.id, lineManager);
                        //socket.join(userData.id);
                        lineManager.initDialoge(userData.id, baseSlots, customerData, this.socketConnection);
                    } else {

                        let response = await userPresent.handleDialoge(userData.message);
                        console.log("response",response)
                        
                    }
                } catch (error) {
                    console.log(error);
                }
         
            });

            socket.on('Bye', async (userData) => {
                console.log("hashmap Val before",map.keys())

                console.log("bye",userData)
                map.delete(userData.id);
                console.log("hashmap Val",map.keys())
                console.log(`${userData.id} left`);
            })

            // $scope.$on('$destroy', function () {
            //     Socket.removeListener('connect');
            // });

        });
    }
}

module.exports = DialogHandler;