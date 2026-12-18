// Descriptions for the A card. Each record corresponds to one seekable replay event.
const setupActions={
 'Align with plate':'Align the open gripper with the sides of the 96-well plate.',
 'Grip plate':'Close the gripper around the plate in the storage rack.',
 'Lift plate':'Lift the plate clear of its slot in the rack.',
 'Carry plate':'Move the plate from storage to the liquid handler.',
 'Lower plate':'Lower the plate over the holder on the liquid handler deck.',
 'Seat plate':'Set the plate into the deck holder and release it.',
 'Retract gripper':'Withdraw the open gripper from the plate holder.',
 'Reach over tip box':'Extend the arm over the tip box in the storage rack.',
 'Lower open gripper':'Lower the gripper along the sides of the tip box.',
 'Grip tip box':'Close the gripper around the sides of the tip box.',
 'Lift tip box':'Lift the tip box off the storage shelf.',
 'Pull clear of rack':'Pull the tip box clear of the rack before turning.',
 'Carry tip box':'Move the tip box from the rack to the liquid handler.',
 'Align over short stand':'Center the tip box over its stand on the deck.',
 'Lower tip box':'Lower the tip box onto the stand beside the plate.',
 'Seat tip box':'Set the tip box into the holder on the stand.',
 'Release tip box':'Open the gripper to release the tip box.',
 'Raise open gripper':'Lift the open gripper above the tip box.',
 'Withdraw gripper':'Retract the gripper clear of the liquid handler.'
}
const transferActions={
 'Park head':'Return the pipette head to its home position before the plate moves.',
 'Approach plate':'Move the open gripper over the plate on the liquid handler deck.',
 'Move toward reader':'Carry the plate from the liquid handler toward the reader.',
 'Rotate plate 90°':'Rotate the plate 90° to align the wells with the reader tray.',
 'Lower onto tray':'Lower the plate into the holder on the extended reader tray.',
 'Retract tray':'Draw the loaded tray into the reader chamber.',
 'Reach for plate':'Position the open gripper over the plate on the reader tray.',
 'Return plate':'Carry the plate back from the reader to the liquid handler.',
 'Lower onto deck':'Lower the plate into its original holder on the deck.',
 'Retract empty tray':'Draw the empty tray back into the reader chamber.',
 'Park arm':'Return the arm to its resting position clear of the deck.'
}
const transferPairs={
 'Grip plate':['Close the gripper around the plate on the deck.','Grip the plate on the extended reader tray.'],
 'Lift plate':['Lift the plate clear of the liquid handler deck.','Lift the plate off the reader tray for the return transfer.'],
 'Open door':['Open the reader door to receive the plate.','Open the reader door to unload the plate after the scan.'],
 'Extend tray':['Extend the empty tray toward the robotic arm.','Extend the tray with the plate for pickup.'],
 'Release plate':['Open the gripper and leave the plate on the reader tray.','Release the plate in the holder on the liquid handler deck.'],
 'Retract gripper':['Move the open gripper clear of the reader tray.','Withdraw the gripper from the liquid handler deck.'],
 'Close door':['Close the reader chamber with the plate inside.','Close the reader door after retracting the empty tray.']
}
function describeOperation(row,run,round){
 const {label,well,dose,stage,returning}=row
 let device={Pipette:'Liquid handler',Arm:'Robotic arm',Reader:'Plate reader'}[row.device]
 let message,detail='',scan=false
 if(stage==='setup'){
   const plate=row.cargo==='Plate'
   if(label==='Approach rack')message=plate?'Approach the storage rack to collect the 96-well plate.':'Return to the storage rack to collect the tip box.'
   else if(label==='Park arm')message=plate?'Park the arm between the plate and tip box transfers.':'Park the arm clear of the deck for liquid handling.'
   else message=setupActions[label]
 }else if(dose){
   const {volume,tip,tube,requested,filled,total}=dose
   const stock=Number.isFinite(dose.ph)?'buffer at pH '+dose.ph.toFixed(2):
     ({Red:'red dye',Blue:'blue dye',Green:'green dye',Water:'water',Indicator:'indicator'}[dose.name]||dose.name)
   const amount=volume+' µL of '+stock
   if(label.startsWith('Pick up tip')){
     message='Pick up tip '+tip+' to transfer '+amount+' from tube '+tube+' to well '+well+'.'
   }else if(label.startsWith('Aspirate')){
     message='Aspirate '+amount+' from tube '+tube+' with tip '+tip+'.'
     if(Number.isFinite(requested)&&volume!==requested){
       const change=volume-requested
       detail='Requested '+requested+' µL · drift '+(change>0?'+':'−')+Math.abs(change)+' µL'
     }
   }else if(label.startsWith('Dispense')){
     message='Dispense '+amount+' into well '+well+'.'
     detail='Well volume · '+filled+' of '+total+' µL'
   }else if(label.startsWith('Mix in')){
     message='Reuse tip '+tip+' to mix the contents of well '+well+'.'
     detail='Cycle '+row.detail+' · '+total+' µL in the well'
   }else if(label==='Eject tip'){
     message='Eject tip '+tip+' into the waste bin after transferring '+stock+' to '+well+'.'
   }
 }else if(label.startsWith('Read ')){
   if(stage==='reference'){
     message='Scan reference well '+well+' from 380 to 780 nm.'
     scan=true
   }else if(run.od_source==='measured_lookup'){
     device='Spectrum lookup'
     message='Load the reference spectrum for buffer '+round.buffer_id+' at pH '+round.ph.toFixed(2)+'.'
     scan=true
   }else if(round.od){
     message='Scan well '+well+' from 380 to 780 nm at 1 nm intervals.'
     scan=true
   }else{
     device='Simulation'
     message='Calculate the simulated color of well '+well+'.'
     detail='L* '+round.lab[0].toFixed(2)+' · a* '+round.lab[1].toFixed(2)+' · b* '+round.lab[2].toFixed(2)
   }
   if(scan&&stage==='sample'){
     const count=round.od.filter(Number.isFinite).length
     detail=count+' of '+round.od.length+' absorbance values'
   }
 }else{
   message=transferActions[label]||transferPairs[label]?.[Number(returning)]
   if(label==='Park head'&&stage==='sample')detail='Well '+well+' · '+Object.values(round.recipe).reduce((sum,x)=>sum+x,0)+' µL'
   if(label==='Close door'&&!returning&&run.source==='measured')detail='Scan range · 380–780 nm'
   if(label==='Open door'&&returning&&stage==='sample'){
     if(run.metric==='spectrum_rmse')detail='Well '+well+' · RMSE '+round.score.toFixed(3)
     else if(Number.isFinite(round.score))detail='Well '+well+' · ΔE₀₀ '+round.score.toFixed(2)
     else detail='Well '+well+' · pH '+round.ph.toFixed(2)
   }
 }
 if(stage==='sample'&&round.violated&&((label.startsWith('Read '))||returning&&label==='Open door')){
   detail+=' · Constraint violated'
 }
 return {device,message:message||label,detail,scan}
}

const operationIcons={
 Pipette:'<path d="m14 6 4 4-9.5 9.5H5v-3.6L14 6Zm-2-2 8 8M15 7l4-4a1.4 1.4 0 0 1 2 2l-4 4M5 19.5 3 21.5"/>',
 Arm:'<circle cx="7" cy="6" r="2.6"/><circle cx="16.5" cy="10" r="2.2"/><path d="M4 21h11M6 21v-4h7v4M8 17 5.5 8m6 9L9 8l5.5 2M9.5 5l8 3m-1 4v3m-3 3 1-3h4l1 3"/>',
 Reader:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M5 14h3l2-6 3.5 8 2-5L17 14h2"/>'
}
function renderOperation(button,row,index,round){
 const op=row.operation=describeOperation(row,run,round)
 button.innerHTML='<span class="step-no"></span><strong><svg viewBox="0 0 24 24" aria-hidden="true">'+
   operationIcons[row.device]+'</svg></strong><time></time><span class="log-message"></span><small></small>'
 button.querySelector('.step-no').textContent=num(index+1)
 button.querySelector('strong').append(op.device)
 button.querySelector('time').textContent=row.time
 button.querySelector('.log-message').textContent=op.message
 button.querySelector('small').textContent=op.detail
}

function operationText(row,round,text,button){
 const op=row.operation
 // The spectral cursor follows the original player, including gaps in the record.
 if(op.scan){
   const wavelength=Number(text.match(/(\d+) nm/)?.[1])
   if(Number.isFinite(wavelength)){
     const value=row.stage==='sample'?round.od[wavelength-380]:null
     const reading=wavelength+' nm'+(row.stage==='reference'?'':Number.isFinite(value)?' · OD '+value.toFixed(4):' · No reading')
     button.querySelector('small').textContent=reading
     return op.device+' · '+row.well+' · '+reading
   }
 }
 return op.message+(op.detail?'  '+op.detail:'')
}
